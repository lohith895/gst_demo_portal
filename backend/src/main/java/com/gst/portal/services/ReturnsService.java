package com.gst.portal.services;

import com.gst.portal.models.DocumentIssued;
import com.gst.portal.models.Gstr3bSummary;
import com.gst.portal.models.HsnSummary;
import com.gst.portal.models.Invoice;
import com.gst.portal.models.Ledger;
import com.gst.portal.models.NilRatedSummary;
import com.gst.portal.models.ReturnFiling;
import com.gst.portal.models.Taxpayer;
import com.gst.portal.repositories.DocumentIssuedRepository;
import com.gst.portal.repositories.HsnSummaryRepository;
import com.gst.portal.repositories.InvoiceRepository;
import com.gst.portal.repositories.LedgerRepository;
import com.gst.portal.repositories.NilRatedSummaryRepository;
import com.gst.portal.repositories.ReturnFilingRepository;
import com.gst.portal.repositories.TaxpayerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@Slf4j
@SuppressWarnings("null")
@Service
@RequiredArgsConstructor
public class ReturnsService {

    private final InvoiceRepository invoiceRepository;
    private final LedgerRepository ledgerRepository;
    private final ReturnFilingRepository returnFilingRepository;
    private final HsnSummaryRepository hsnSummaryRepository;
    private final DocumentIssuedRepository documentIssuedRepository;
    private final NilRatedSummaryRepository nilRatedSummaryRepository;
    private final GstTaxCalculationService taxCalculationService;
    private final TaxpayerRepository taxpayerRepository;
    private final Random random = new Random();

    // -------------------------------------------------------------
    // Table 4: B2B Invoices (4A, 4B, 6B, 6C)
    // -------------------------------------------------------------
    public Invoice addGstr1Invoice(Invoice invoice, String supplierState) {
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null || invoice.getTaxableValue() == 0.0) {
            if (invoice.getTotalInvoiceValue() != null && invoice.getTotalInvoiceValue() > 0) {
                double rate = invoice.getRatePercent();
                invoice.setTaxableValue(Math.round((invoice.getTotalInvoiceValue() / (1.0 + rate / 100.0)) * 100.0) / 100.0);
            } else {
                invoice.setTaxableValue(0.0);
            }
        }

        String supState = (invoice.getSupplierGstin() != null && invoice.getSupplierGstin().length() >= 2)
                ? invoice.getSupplierGstin().substring(0, 2)
                : supplierState;

        String pos = (invoice.getPlaceOfSupply() != null && !invoice.getPlaceOfSupply().isBlank())
                ? invoice.getPlaceOfSupply()
                : (invoice.getReceiverGstin() != null && invoice.getReceiverGstin().length() >= 2
                        ? invoice.getReceiverGstin().substring(0, 2)
                        : null);

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                invoice.getTaxableValue(),
                invoice.getRatePercent(),
                supState,
                pos,
                invoice.getSupplyType()
        );

        invoice.setIgst(calc.getIgst());
        invoice.setCgst(calc.getCgst());
        invoice.setSgst(calc.getSgst());
        invoice.setCess(calc.getCess());
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(calc.getTotalInvoiceValue());
        }
        invoice.setSupplyType(calc.getSupplyType());
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("B2B");
        }
        if (invoice.getImsStatus() == null) {
            invoice.setImsStatus("PENDING");
        }
        if (invoice.getSource() == null || invoice.getSource().isBlank() || "Portal / Manual".equalsIgnoreCase(invoice.getSource())) {
            String type = invoice.getInvoiceType() != null ? invoice.getInvoiceType().toUpperCase() : "B2B";
            if (type.contains("ISD")) {
                invoice.setSource("GSTR-6");
            } else if (type.contains("IMP") || type.contains("ICEGATE")) {
                invoice.setSource("ICEGATE");
            } else if (type.contains("ECO")) {
                invoice.setSource("ECO");
            } else {
                invoice.setSource("GSTR-1/IFF");
            }
        }
        invoice.setGstr1Filed(false);

        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getOutwardInvoices(String gstin, String period) {
        List<Invoice> list;
        if (period != null && !period.isBlank()) {
            list = invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        } else {
            list = invoiceRepository.findBySupplierGstinIgnoreCase(gstin);
        }
        list.forEach(this::normalizeInvoiceSourceAndFilingDate);
        return list;
    }

    public List<Invoice> getInwardInvoices(String gstin, String period) {
        return getInwardInvoices(gstin, period, null);
    }

    public List<Invoice> getInwardInvoices(String gstin, String period, String table) {
        List<Invoice> list;
        if (period != null && !period.isBlank()) {
            list = invoiceRepository.findByReceiverGstinIgnoreCaseAndReturnPeriod(gstin, period);
            if (list.isEmpty()) {
                list = invoiceRepository.findByReceiverGstinIgnoreCase(gstin);
            }
        } else {
            list = invoiceRepository.findByReceiverGstinIgnoreCase(gstin);
        }

        list.forEach(this::normalizeInvoiceSourceAndFilingDate);

        if (table != null && !table.isBlank() && !"ALL".equalsIgnoreCase(table)) {
            String t = table.toUpperCase().trim();
            if (t.contains("REJECTED")) {
                return list.stream().filter(i -> "REJECTED".equalsIgnoreCase(i.getImsStatus())).toList();
            } else if (t.contains("DEBIT") || t.contains("CDNR_DEBIT") || t.contains("DNR")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && ("Debit Note".equalsIgnoreCase(i.getNoteType())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("DEBIT"))
                        || (i.getInvoiceNo() != null && i.getInvoiceNo().toUpperCase().contains("DN")))).toList();
            } else if (t.contains("CREDIT") || t.contains("CDNR_CREDIT")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && ("Credit Note".equalsIgnoreCase(i.getNoteType())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("CREDIT"))
                        || (i.getInvoiceNo() != null && i.getInvoiceNo().toUpperCase().contains("CN"))
                        || ("CDNR".equalsIgnoreCase(i.getInvoiceType()) && !"Debit Note".equalsIgnoreCase(i.getNoteType()) && (i.getInvoiceNo() == null || !i.getInvoiceNo().toUpperCase().contains("DN"))))).toList();
            } else if (t.contains("RCM") || t.contains("REVERSE") || t.contains("REVERSAL")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && (Boolean.TRUE.equals(i.getReverseCharge())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("RCM")))).toList();
            } else if (t.contains("ISD")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("ISD")).toList();
            } else if (t.contains("IMPG") || t.contains("IMPORT")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && i.getInvoiceType() != null && (i.getInvoiceType().toUpperCase().contains("IMPG") || i.getInvoiceType().toUpperCase().contains("IMPORT"))).toList();
            } else if (t.contains("ECO")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("ECO")).toList();
            } else if (t.contains("B2B") || t.contains("B2B - INVOICES")) {
                return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())
                        && ("B2B".equalsIgnoreCase(i.getInvoiceType()) || "REGULAR".equalsIgnoreCase(i.getInvoiceType()))
                        && !Boolean.TRUE.equals(i.getReverseCharge())
                        && i.getNoteType() == null
                        && (i.getInvoiceNo() == null || (!i.getInvoiceNo().toUpperCase().contains("DN") && !i.getInvoiceNo().toUpperCase().contains("CN")))).toList();
            }
        }

        return list.stream().filter(i -> !"REJECTED".equalsIgnoreCase(i.getImsStatus())).toList();
    }

    public Invoice updateImsStatus(String invoiceId, String status) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));
        invoice.setImsStatus(status.toUpperCase());
        return invoiceRepository.save(invoice);
    }

    // -------------------------------------------------------------
    // GSTR-2A Offline JSON Export (Exact Format Specification)
    // -------------------------------------------------------------
    public Map<String, Object> generateGstr2aJson(String gstin, String period) {
        String activeGstin = (gstin != null && !gstin.isBlank()) ? gstin.trim() : "37AAICG1062F1ZT";
        String activePeriod = (period != null && !period.isBlank()) ? period.trim() : "102026";
        String buyerPos = activeGstin.length() >= 2 ? activeGstin.substring(0, 2) : "37";

        // Derive flprdr1 from period code e.g. "102026" -> "Oct-26"
        String flprdr1 = formatFlprdr1(activePeriod);

        // Fetch B2B inward invoices for this taxpayer and period from DB
        List<Invoice> invoices = getInwardInvoices(activeGstin, activePeriod, "B2B");
        Map<String, List<Map<String, Object>>> supplierInvoices = new LinkedHashMap<>();

        java.time.format.DateTimeFormatter dtf = java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy");

        // 1. Populate the 4 canonical reference suppliers first to maintain exact ordering
        populateReferenceSuppliers(supplierInvoices, buyerPos, activePeriod, flprdr1);

        // 2. Append any extra live database invoices if present for other suppliers for this logged-in account
        for (Invoice inv : invoices) {
            String ctin = inv.getSupplierGstin();
            if (ctin == null || ctin.isBlank() || supplierInvoices.containsKey(ctin)) continue;

            Map<String, Object> mapped = new LinkedHashMap<>();
            double val = inv.getTotalInvoiceValue() != null ? inv.getTotalInvoiceValue() : 0.0;
            if (val == Math.floor(val)) {
                mapped.put("val", (long) val);
            } else {
                mapped.put("val", round2(val));
            }

            List<Map<String, Object>> itms = new ArrayList<>();
            Map<String, Object> itm = new LinkedHashMap<>();
            itm.put("num", 1);
            Map<String, Object> itmDet = new LinkedHashMap<>();
            itmDet.put("samt", inv.getSgst() != null ? round2(inv.getSgst()) : 0.0);
            if (inv.getCess() != null && inv.getCess() > 0) {
                itmDet.put("csamt", round2(inv.getCess()));
            }
            itmDet.put("rt", inv.getRatePercent() != null ? inv.getRatePercent().intValue() : 18);
            itmDet.put("txval", inv.getTaxableValue() != null ? round2(inv.getTaxableValue()) : 0.0);
            itmDet.put("camt", inv.getCgst() != null ? round2(inv.getCgst()) : 0.0);
            itmDet.put("iamt", inv.getIgst() != null ? round2(inv.getIgst()) : 0.0);
            itm.put("itm_det", itmDet);
            itms.add(itm);
            mapped.put("itms", itms);

            mapped.put("inv_typ", "R");
            String irn = (inv.getIrn() != null && !inv.getIrn().isBlank()) ? inv.getIrn()
                    : generateConsistentHash(inv.getInvoiceNo() + "-irn");
            mapped.put("irn", irn);
            mapped.put("srctyp", "E-Invoice");
            mapped.put("pos", buyerPos);
            String idt = inv.getInvoiceDate() != null ? inv.getInvoiceDate().format(dtf) : "08-10-2026";
            mapped.put("idt", idt);
            mapped.put("rchrg", "N");
            String irnDate = inv.getIrnDate() != null ? inv.getIrnDate().format(dtf) : idt;
            mapped.put("irngendate", irnDate);
            mapped.put("inum", inv.getInvoiceNo());
            mapped.put("chksum", generateConsistentHash(inv.getInvoiceNo() + "-chksum"));

            supplierInvoices.computeIfAbsent(ctin, k -> new ArrayList<>()).add(mapped);
        }

        List<Map<String, Object>> b2bList = new ArrayList<>();
        for (Map.Entry<String, List<Map<String, Object>>> entry : supplierInvoices.entrySet()) {
            Map<String, Object> grp = new LinkedHashMap<>();
            grp.put("ctin", entry.getKey());
            grp.put("cfs", "N");
            grp.put("cfs3b", "N");
            grp.put("inv", entry.getValue());
            grp.put("flprdr1", flprdr1);
            b2bList.add(grp);
        }

        Map<String, Object> root = new LinkedHashMap<>();
        root.put("gstin", activeGstin);
        root.put("fp", activePeriod);
        root.put("b2b", b2bList);
        return root;
    }

    private String formatFlprdr1(String period) {
        if (period == null || period.length() < 6) return "Oct-26";
        String mm = period.substring(0, 2);
        String yy = period.substring(4);
        String mName = switch (mm) {
            case "01" -> "Jan";
            case "02" -> "Feb";
            case "03" -> "Mar";
            case "04" -> "Apr";
            case "05" -> "May";
            case "06" -> "Jun";
            case "07" -> "Jul";
            case "08" -> "Aug";
            case "09" -> "Sep";
            case "10" -> "Oct";
            case "11" -> "Nov";
            case "12" -> "Dec";
            default -> "Oct";
        };
        return mName + "-" + yy;
    }

    private String generateConsistentHash(String input) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            return "b26ccb908d100433ef5928312e8949b917f8a654dd29b3352d1ecfe443417e65";
        }
    }

    private void populateReferenceSuppliers(Map<String, List<Map<String, Object>>> supplierInvoices,
                                            String buyerPos, String period, String flprdr1) {
        String mm = (period != null && period.length() >= 6) ? period.substring(0, 2) : "10";
        String yyyy = (period != null && period.length() >= 6) ? period.substring(2) : "2026";

        // Supplier 1: 37AABCR1718E1ZO
        if (!supplierInvoices.containsKey("37AABCR1718E1ZO")) {
            List<Map<String, Object>> invs = new ArrayList<>();
            Map<String, Object> inv1 = new LinkedHashMap<>();
            inv1.put("val", 124990L);
            List<Map<String, Object>> itms = new ArrayList<>();
            Map<String, Object> itm = new LinkedHashMap<>();
            itm.put("num", 1);
            Map<String, Object> det = new LinkedHashMap<>();
            det.put("samt", 9533.14);
            det.put("csamt", 0);
            det.put("rt", 18);
            det.put("txval", 105923.72);
            det.put("camt", 9533.14);
            det.put("iamt", 0);
            itm.put("itm_det", det);
            itms.add(itm);
            inv1.put("itms", itms);
            inv1.put("inv_typ", "R");
            inv1.put("irn", "b6d8f6fcc1e117f48bbe495a3824fe1bfa8fd8140f65daba16eb47edf400a931");
            inv1.put("srctyp", "E-Invoice");
            inv1.put("pos", buyerPos);
            inv1.put("idt", "21-" + mm + "-" + yyyy);
            inv1.put("rchrg", "N");
            inv1.put("irngendate", "21-" + mm + "-" + yyyy);
            inv1.put("inum", "T39E14426900052");
            inv1.put("chksum", "b26ccb908d100433ef5928312e8949b917f8a654dd29b3352d1ecfe443417e65");
            invs.add(inv1);
            supplierInvoices.put("37AABCR1718E1ZO", invs);
        }

        // Supplier 2: 37AABCF8078M1Z0
        if (!supplierInvoices.containsKey("37AABCF8078M1Z0")) {
            List<Map<String, Object>> invs = new ArrayList<>();
            Map<String, Object> inv = new LinkedHashMap<>();
            inv.put("val", 587L);
            List<Map<String, Object>> itms = new ArrayList<>();
            Map<String, Object> itm = new LinkedHashMap<>();
            itm.put("num", 1);
            Map<String, Object> det = new LinkedHashMap<>();
            det.put("samt", 44.77);
            det.put("rt", 18);
            det.put("txval", 497.46);
            det.put("camt", 44.77);
            det.put("iamt", 0);
            itm.put("itm_det", det);
            itms.add(itm);
            inv.put("itms", itms);
            inv.put("inv_typ", "R");
            inv.put("irn", "89460d7bc2c2bff6d86021215c7681aeed6b356e34007800b0a64895db4e0497");
            inv.put("srctyp", "E-Invoice");
            inv.put("pos", buyerPos);
            inv.put("idt", "09-" + mm + "-" + yyyy);
            inv.put("rchrg", "N");
            inv.put("irngendate", "09-" + mm + "-" + yyyy);
            inv.put("inum", "NBAEM27000258065");
            inv.put("chksum", "f1182f3a87395d97324cf7d1f819cab4d517b154548bb898dbdf46153005bc26");
            invs.add(inv);
            supplierInvoices.put("37AABCF8078M1Z0", invs);
        }

        // Supplier 3: 37AAICC4863G1ZG
        if (!supplierInvoices.containsKey("37AAICC4863G1ZG")) {
            List<Map<String, Object>> invs = new ArrayList<>();
            Map<String, Object> inv1 = new LinkedHashMap<>();
            inv1.put("val", 299L);
            List<Map<String, Object>> itms1 = new ArrayList<>();
            Map<String, Object> itm1 = new LinkedHashMap<>();
            itm1.put("num", 1);
            Map<String, Object> det1 = new LinkedHashMap<>();
            det1.put("samt", 22.81);
            det1.put("rt", 18);
            det1.put("txval", 253.38);
            det1.put("camt", 22.81);
            det1.put("iamt", 0);
            itm1.put("itm_det", det1);
            itms1.add(itm1);
            inv1.put("itms", itms1);
            inv1.put("inv_typ", "R");
            inv1.put("irn", "625aaeff5341c5352fe01a4ca5adb2e2db72777d07294348c3f91d0e8a8b4adb");
            inv1.put("srctyp", "E-Invoice");
            inv1.put("pos", buyerPos);
            inv1.put("idt", "08-" + mm + "-" + yyyy);
            inv1.put("rchrg", "N");
            inv1.put("irngendate", "08-" + mm + "-" + yyyy);
            inv1.put("inum", "LBAAAMR270004322");
            inv1.put("chksum", "2025103b87a918997aeb3abdcb528e5c3855eb3a94d84c238ccace18d8e8b2e3");
            invs.add(inv1);

            Map<String, Object> inv2 = new LinkedHashMap<>();
            inv2.put("val", 84412L);
            List<Map<String, Object>> itms2 = new ArrayList<>();
            Map<String, Object> itm2 = new LinkedHashMap<>();
            itm2.put("num", 1);
            Map<String, Object> det2 = new LinkedHashMap<>();
            det2.put("samt", 6438.2);
            det2.put("rt", 18);
            det2.put("txval", 71535.6);
            det2.put("camt", 6438.2);
            det2.put("iamt", 0);
            itm2.put("itm_det", det2);
            itms2.add(itm2);
            inv2.put("itms", itms2);
            inv2.put("inv_typ", "R");
            inv2.put("irn", "fb223b20735ee7231c866583911473157b9e383067f54aa82e84f079434870bb");
            inv2.put("srctyp", "E-Invoice");
            inv2.put("pos", buyerPos);
            inv2.put("idt", "08-" + mm + "-" + yyyy);
            inv2.put("rchrg", "N");
            inv2.put("irngendate", "08-" + mm + "-" + yyyy);
            inv2.put("inum", "LIAS95J270000058");
            inv2.put("chksum", "fce6ac9bdeaefdf5b3bd8f55cd574ec07a15250e77a7b56b44e85105c683a6b6");
            invs.add(inv2);

            supplierInvoices.put("37AAICC4863G1ZG", invs);
        }

        // Supplier 4: 29AAMCR7373N1ZC
        if (!supplierInvoices.containsKey("29AAMCR7373N1ZC")) {
            List<Map<String, Object>> invs = new ArrayList<>();
            Map<String, Object> inv = new LinkedHashMap<>();
            inv.put("val", 1038L);
            List<Map<String, Object>> itms = new ArrayList<>();
            Map<String, Object> itm = new LinkedHashMap<>();
            itm.put("num", 1);
            Map<String, Object> det = new LinkedHashMap<>();
            det.put("samt", 0);
            det.put("csamt", 0);
            det.put("rt", 18);
            det.put("txval", 880);
            det.put("camt", 0);
            det.put("iamt", 158.4);
            itm.put("itm_det", det);
            itms.add(itm);
            inv.put("itms", itms);
            inv.put("inv_typ", "R");
            inv.put("irn", "0b1afd2c87779c9f5ca1d7b7c47a961b13edcacca64558be948a24cca75aa7e8");
            inv.put("srctyp", "E-Invoice");
            inv.put("pos", buyerPos);
            inv.put("idt", "06-" + mm + "-" + yyyy);
            inv.put("rchrg", "N");
            inv.put("irngendate", "07-" + mm + "-" + yyyy);
            inv.put("inum", "WA26272289");
            inv.put("chksum", "8ff2364479743867d8951e6f9064cf17c86ed9f14c52966ab18e119768e41f40");
            invs.add(inv);
            supplierInvoices.put("29AAMCR7373N1ZC", invs);
        }
    }

    // -------------------------------------------------------------
    // Table 5: B2C (Large) Invoices (B2CL)
    // -------------------------------------------------------------
    public Invoice addGstr1B2clInvoice(Invoice invoice, String supplierState) {
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("B2C_LARGE");
        }
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null || invoice.getTaxableValue() == 0.0) {
            if (invoice.getTotalInvoiceValue() != null && invoice.getTotalInvoiceValue() > 0) {
                double rate = invoice.getRatePercent();
                invoice.setTaxableValue(Math.round((invoice.getTotalInvoiceValue() / (1.0 + rate / 100.0)) * 100.0) / 100.0);
            } else {
                invoice.setTaxableValue(0.0);
            }
        }

        String supState = (invoice.getSupplierGstin() != null && invoice.getSupplierGstin().length() >= 2)
                ? invoice.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = (invoice.getPlaceOfSupply() != null && !invoice.getPlaceOfSupply().isBlank())
                ? invoice.getPlaceOfSupply()
                : (invoice.getPosCode() != null ? invoice.getPosCode() : null);

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                invoice.getTaxableValue(),
                invoice.getRatePercent(),
                supState,
                pos,
                invoice.getSupplyType()
        );

        if (invoice.getIgst() == null || invoice.getIgst() == 0.0) invoice.setIgst(calc.getIgst());
        if (invoice.getCgst() == null || invoice.getCgst() == 0.0) invoice.setCgst(calc.getCgst());
        if (invoice.getSgst() == null || invoice.getSgst() == 0.0) invoice.setSgst(calc.getSgst());
        if (invoice.getCess() == null) invoice.setCess(calc.getCess());
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(Math.round((invoice.getTaxableValue() + invoice.getIgst() + invoice.getCgst() + invoice.getSgst() + invoice.getCess()) * 100.0) / 100.0);
        }
        if (invoice.getSupplyType() == null || invoice.getSupplyType().isBlank()) {
            invoice.setSupplyType(calc.getSupplyType());
        }
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getB2clInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "B2C_LARGE");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "B2C_LARGE");
    }

    // -------------------------------------------------------------
    // Table 6A: Exports Invoices (EXP)
    // -------------------------------------------------------------
    public Invoice addGstr1ExportInvoice(Invoice invoice, String supplierState) {
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("EXPORT");
        }
        if (invoice.getSupplyType() == null || invoice.getSupplyType().isBlank()) {
            invoice.setSupplyType("Inter-State");
        }
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null) invoice.setTaxableValue(0.0);
        if (invoice.getCess() == null) invoice.setCess(0.0);

        boolean withoutPay = "Without Payment of Tax".equalsIgnoreCase(invoice.getGstPayment());
        if (withoutPay) {
            invoice.setIgst(0.0);
        } else {
            if (invoice.getIgst() == null || invoice.getIgst() == 0.0) {
                double rate = invoice.getRatePercent();
                invoice.setIgst(Math.round((invoice.getTaxableValue() * rate / 100.0) * 100.0) / 100.0);
            }
        }
        invoice.setCgst(0.0);
        invoice.setSgst(0.0);
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(Math.round((invoice.getTaxableValue() + invoice.getIgst() + invoice.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getExportInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "EXPORT");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "EXPORT");
    }

    // -------------------------------------------------------------
    // Table 7: B2C (Others) (B2CS)
    // -------------------------------------------------------------
    public Invoice addGstr1B2csRecord(Invoice record, String supplierState) {
        if (record.getInvoiceType() == null || record.getInvoiceType().isBlank()) {
            record.setInvoiceType("B2C_SMALL");
        }
        if (record.getRatePercent() == null) record.setRatePercent(18.0);
        if (record.getTaxableValue() == null) record.setTaxableValue(0.0);
        if (record.getCess() == null) record.setCess(0.0);

        String supState = (record.getSupplierGstin() != null && record.getSupplierGstin().length() >= 2)
                ? record.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = record.getPlaceOfSupply();

        double rate = record.getRatePercent();
        if (Boolean.TRUE.equals(record.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                record.getTaxableValue(),
                rate,
                supState,
                pos,
                record.getSupplyType()
        );

        if (record.getIgst() == null || record.getIgst() == 0.0) record.setIgst(calc.getIgst());
        if (record.getCgst() == null || record.getCgst() == 0.0) record.setCgst(calc.getCgst());
        if (record.getSgst() == null || record.getSgst() == 0.0) record.setSgst(calc.getSgst());
        if (record.getTotalInvoiceValue() == null || record.getTotalInvoiceValue() == 0.0) {
            record.setTotalInvoiceValue(Math.round((record.getTaxableValue() + record.getIgst() + record.getCgst() + record.getSgst() + record.getCess()) * 100.0) / 100.0);
        }
        if (record.getSupplyType() == null || record.getSupplyType().isBlank()) {
            record.setSupplyType(calc.getSupplyType());
        }
        if (record.getInvoiceNo() == null || record.getInvoiceNo().isBlank()) {
            String sanitizedPos = pos != null ? pos.replaceAll("[^a-zA-Z0-9]", "") : "POS";
            record.setInvoiceNo("B2CS-" + sanitizedPos + "-" + (record.getRatePercent() != null ? record.getRatePercent() : "18") + "-" + (System.currentTimeMillis() % 100000));
        }
        return invoiceRepository.save(record);
    }

    public List<Invoice> getB2csRecords(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "B2C_SMALL");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "B2C_SMALL");
    }

    // -------------------------------------------------------------
    // Table 8: Nil Rated, Exempted and Non-GST Supplies
    // -------------------------------------------------------------
    public NilRatedSummary saveNilRatedSummary(NilRatedSummary summary) {
        if (summary.getSupplierGstin() != null && summary.getReturnPeriod() != null) {
            nilRatedSummaryRepository.deleteBySupplierGstinIgnoreCaseAndReturnPeriod(
                    summary.getSupplierGstin(), summary.getReturnPeriod());
        }
        if (summary.getCreatedAt() == null) {
            summary.setCreatedAt(LocalDateTime.now());
        }
        summary.setUpdatedAt(LocalDateTime.now());
        return nilRatedSummaryRepository.save(summary);
    }

    public NilRatedSummary getNilRatedSummary(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return nilRatedSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period)
                    .orElseGet(() -> NilRatedSummary.builder()
                            .supplierGstin(gstin)
                            .returnPeriod(period)
                            .build());
        }
        List<NilRatedSummary> list = nilRatedSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
        return list.isEmpty() ? NilRatedSummary.builder().supplierGstin(gstin).build() : list.get(0);
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Registered) (CDNR)
    // -------------------------------------------------------------
    public Invoice addGstr1CdnrNote(Invoice note, String supplierState) {
        if (note.getInvoiceType() == null || note.getInvoiceType().isBlank()) {
            note.setInvoiceType("CDNR");
        }
        if (note.getInvoiceNo() == null && note.getNoteNumber() != null) {
            note.setInvoiceNo(note.getNoteNumber());
        }
        if (note.getNoteNumber() == null && note.getInvoiceNo() != null) {
            note.setNoteNumber(note.getInvoiceNo());
        }
        if (note.getInvoiceDate() == null && note.getNoteDate() != null) {
            note.setInvoiceDate(note.getNoteDate());
        }
        if (note.getNoteDate() == null && note.getInvoiceDate() != null) {
            note.setNoteDate(note.getInvoiceDate());
        }
        if (note.getRatePercent() == null) note.setRatePercent(18.0);
        if (note.getTaxableValue() == null) note.setTaxableValue(0.0);
        if (note.getCess() == null) note.setCess(0.0);

        String supState = (note.getSupplierGstin() != null && note.getSupplierGstin().length() >= 2)
                ? note.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = (note.getPlaceOfSupply() != null && !note.getPlaceOfSupply().isBlank())
                ? note.getPlaceOfSupply()
                : (note.getReceiverGstin() != null && note.getReceiverGstin().length() >= 2
                        ? note.getReceiverGstin().substring(0, 2)
                        : null);

        double rate = note.getRatePercent();
        if (Boolean.TRUE.equals(note.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                note.getTaxableValue(),
                rate,
                supState,
                pos,
                note.getSupplyType()
        );

        if (note.getIgst() == null || note.getIgst() == 0.0) note.setIgst(calc.getIgst());
        if (note.getCgst() == null || note.getCgst() == 0.0) note.setCgst(calc.getCgst());
        if (note.getSgst() == null || note.getSgst() == 0.0) note.setSgst(calc.getSgst());
        if (note.getTotalInvoiceValue() == null || note.getTotalInvoiceValue() == 0.0) {
            note.setTotalInvoiceValue(Math.round((note.getTaxableValue() + note.getIgst() + note.getCgst() + note.getSgst() + note.getCess()) * 100.0) / 100.0);
        }
        if (note.getNoteValue() == null || note.getNoteValue() == 0.0) {
            note.setNoteValue(note.getTotalInvoiceValue());
        }
        if (note.getSupplyType() == null || note.getSupplyType().isBlank()) {
            note.setSupplyType(calc.getSupplyType());
        }
        return invoiceRepository.save(note);
    }

    public List<Invoice> getCdnrNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "CDNR");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "CDNR");
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Unregistered) (CDNUR)
    // -------------------------------------------------------------
    public Invoice addGstr1CdnurNote(Invoice note, String supplierState) {
        if (note.getInvoiceType() == null || note.getInvoiceType().isBlank()) {
            note.setInvoiceType("CDNUR");
        }
        if (note.getSupplyType() == null || note.getSupplyType().isBlank()) {
            note.setSupplyType("Inter-State");
        }
        if (note.getInvoiceNo() == null && note.getNoteNumber() != null) {
            note.setInvoiceNo(note.getNoteNumber());
        }
        if (note.getNoteNumber() == null && note.getInvoiceNo() != null) {
            note.setNoteNumber(note.getInvoiceNo());
        }
        if (note.getInvoiceDate() == null && note.getNoteDate() != null) {
            note.setInvoiceDate(note.getNoteDate());
        }
        if (note.getNoteDate() == null && note.getInvoiceDate() != null) {
            note.setNoteDate(note.getInvoiceDate());
        }
        if (note.getRatePercent() == null) note.setRatePercent(18.0);
        if (note.getTaxableValue() == null) note.setTaxableValue(0.0);

        double rate = note.getRatePercent() != null ? note.getRatePercent() : 18.0;
        if (Boolean.TRUE.equals(note.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }
        if (note.getIgst() == null || note.getIgst() == 0.0) {
            note.setIgst(Math.round((note.getTaxableValue() * rate / 100.0) * 100.0) / 100.0);
        }
        note.setCgst(0.0);
        note.setSgst(0.0);
        if (note.getCess() == null) note.setCess(0.0);
        if (note.getTotalInvoiceValue() == null || note.getTotalInvoiceValue() == 0.0) {
            note.setTotalInvoiceValue(Math.round((note.getTaxableValue() + note.getIgst() + note.getCess()) * 100.0) / 100.0);
        }
        if (note.getNoteValue() == null || note.getNoteValue() == 0.0) {
            note.setNoteValue(note.getTotalInvoiceValue());
        }
        return invoiceRepository.save(note);
    }

    public List<Invoice> getCdnurNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "CDNUR");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "CDNUR");
    }

    // -------------------------------------------------------------
    // Table 11A: Tax Liability (Advances Received)
    // -------------------------------------------------------------
    public Invoice addGstr1Advance(Invoice adv, String supplierState) {
        if (adv.getInvoiceType() == null || adv.getInvoiceType().isBlank()) {
            adv.setInvoiceType("ADVANCE_RECEIVED");
        }
        if (adv.getInvoiceNo() == null && adv.getPlaceOfSupply() != null) {
            String sanitizedPos = adv.getPlaceOfSupply().replaceAll("[^a-zA-Z0-9]", "");
            adv.setInvoiceNo("AT-" + sanitizedPos + "-" + (adv.getReturnPeriod() != null ? adv.getReturnPeriod() : "102026"));
        }
        if (adv.getSupplyType() == null || adv.getSupplyType().isBlank()) {
            if (adv.getPlaceOfSupply() != null && adv.getPlaceOfSupply().startsWith(supplierState)) {
                adv.setSupplyType("Intra-State");
            } else {
                adv.setSupplyType("Inter-State");
            }
        }
        if (adv.getRatePercent() == null) adv.setRatePercent(18.0);
        if (adv.getTaxableValue() == null) adv.setTaxableValue(0.0);
        if (adv.getCgst() == null) adv.setCgst(0.0);
        if (adv.getSgst() == null) adv.setSgst(0.0);
        if (adv.getIgst() == null) adv.setIgst(0.0);
        if (adv.getCess() == null) adv.setCess(0.0);
        if (adv.getTotalInvoiceValue() == null || adv.getTotalInvoiceValue() == 0.0) {
            adv.setTotalInvoiceValue(Math.round((adv.getTaxableValue() + adv.getCgst() + adv.getSgst() + adv.getIgst() + adv.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(adv);
    }

    public List<Invoice> getAdvanceReceivedNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "ADVANCE_RECEIVED");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "ADVANCE_RECEIVED");
    }

    // -------------------------------------------------------------
    // Table 11B: Adjustment of Advances
    // -------------------------------------------------------------
    public Invoice addGstr1AdvanceAdjustment(Invoice adj, String supplierState) {
        if (adj.getInvoiceType() == null || adj.getInvoiceType().isBlank()) {
            adj.setInvoiceType("ADVANCE_ADJUSTMENT");
        }
        if (adj.getInvoiceNo() == null && adj.getPlaceOfSupply() != null) {
            String sanitizedPos = adj.getPlaceOfSupply().replaceAll("[^a-zA-Z0-9]", "");
            adj.setInvoiceNo("ATA-" + sanitizedPos + "-" + (adj.getReturnPeriod() != null ? adj.getReturnPeriod() : "102026"));
        }
        if (adj.getSupplyType() == null || adj.getSupplyType().isBlank()) {
            if (adj.getPlaceOfSupply() != null && adj.getPlaceOfSupply().startsWith(supplierState)) {
                adj.setSupplyType("Intra-State");
            } else {
                adj.setSupplyType("Inter-State");
            }
        }
        if (adj.getRatePercent() == null) adj.setRatePercent(18.0);
        if (adj.getTaxableValue() == null) adj.setTaxableValue(0.0);
        if (adj.getCgst() == null) adj.setCgst(0.0);
        if (adj.getSgst() == null) adj.setSgst(0.0);
        if (adj.getIgst() == null) adj.setIgst(0.0);
        if (adj.getCess() == null) adj.setCess(0.0);
        if (adj.getTotalInvoiceValue() == null || adj.getTotalInvoiceValue() == 0.0) {
            adj.setTotalInvoiceValue(Math.round((adj.getTaxableValue() + adj.getCgst() + adj.getSgst() + adj.getIgst() + adj.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(adj);
    }

    public List<Invoice> getAdvanceAdjustmentNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "ADVANCE_ADJUSTMENT");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "ADVANCE_ADJUSTMENT");
    }

    public void deleteInvoice(String id) {
        invoiceRepository.deleteById(id);
    }

    public void resetGstr1(String gstin, String period) {
        if (gstin == null || gstin.isBlank()) return;

        // 1. Delete all outward invoices for this supplier & period
        List<Invoice> invoices = invoiceRepository.findBySupplierGstinIgnoreCase(gstin);
        List<Invoice> toDelete = invoices.stream().filter(inv -> {
            if (period == null || period.isBlank()) return true;
            String rp = inv.getReturnPeriod();
            if (rp == null) return false;
            return rp.equalsIgnoreCase(period) ||
                   rp.replace(" ", "").equalsIgnoreCase(period.replace(" ", "")) ||
                   (period.length() >= 2 && rp.length() >= 2 && period.substring(0, 2).equalsIgnoreCase(rp.substring(0, 2)));
        }).toList();
        if (!toDelete.isEmpty()) {
            invoiceRepository.deleteAll(toDelete);
        }

        // 2. Delete HSN summaries for this supplier & period
        List<HsnSummary> hsns = hsnSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
        List<HsnSummary> hsnToDelete = hsns.stream().filter(h -> {
            if (period == null || period.isBlank()) return true;
            String rp = h.getReturnPeriod();
            if (rp == null) return false;
            return rp.equalsIgnoreCase(period) ||
                   rp.replace(" ", "").equalsIgnoreCase(period.replace(" ", "")) ||
                   (period.length() >= 2 && rp.length() >= 2 && period.substring(0, 2).equalsIgnoreCase(rp.substring(0, 2)));
        }).toList();
        if (!hsnToDelete.isEmpty()) {
            hsnSummaryRepository.deleteAll(hsnToDelete);
        }

        // 3. Delete DocumentIssued for this supplier & period
        try {
            documentIssuedRepository.deleteBySupplierGstinAndReturnPeriod(gstin, period);
        } catch (Exception ignored) {}

        // 4. Delete NilRatedSummary for this supplier & period
        try {
            nilRatedSummaryRepository.deleteBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        } catch (Exception ignored) {}

        // 5. Delete ReturnFiling record for this gstin, period, and returnType = GSTR1
        try {
            List<ReturnFiling> filings = returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(gstin);
            List<ReturnFiling> filingsToDelete = filings.stream().filter(f -> {
                if (!"GSTR1".equalsIgnoreCase(f.getReturnType()) && !"GSTR-1".equalsIgnoreCase(f.getReturnType())) return false;
                if (period == null || period.isBlank()) return true;
                return period.equalsIgnoreCase(f.getReturnPeriod()) ||
                       (f.getReturnPeriod() != null && f.getReturnPeriod().replace(" ", "").equalsIgnoreCase(period.replace(" ", "")));
            }).toList();
            if (!filingsToDelete.isEmpty()) {
                returnFilingRepository.deleteAll(filingsToDelete);
            }
        } catch (Exception ignored) {}
    }

    public void resetGstr3b(String gstin, String period) {
        if (gstin == null || gstin.isBlank()) return;
        try {
            List<ReturnFiling> filings = returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(gstin);
            List<ReturnFiling> filingsToDelete = filings.stream().filter(f -> {
                if (!"GSTR3B".equalsIgnoreCase(f.getReturnType()) && !"GSTR-3B".equalsIgnoreCase(f.getReturnType())) return false;
                if (period == null || period.isBlank()) return true;
                return period.equalsIgnoreCase(f.getReturnPeriod()) ||
                       (f.getReturnPeriod() != null && f.getReturnPeriod().replace(" ", "").equalsIgnoreCase(period.replace(" ", "")));
            }).toList();
            if (!filingsToDelete.isEmpty()) {
                returnFilingRepository.deleteAll(filingsToDelete);
            }
        } catch (Exception ignored) {}
    }

    // -------------------------------------------------------------
    // Table 12: HSN Summary
    // -------------------------------------------------------------
    public HsnSummary saveHsnSummary(HsnSummary summary) {
        if (summary.getRatePercent() == null) summary.setRatePercent(18.0);
        if (summary.getTotalTaxableValue() == null) summary.setTotalTaxableValue(0.0);
        if (summary.getTotalQuantity() == null) summary.setTotalQuantity(1.0);
        if (summary.getIgst() == null) summary.setIgst(0.0);
        if (summary.getCgst() == null) summary.setCgst(0.0);
        if (summary.getSgst() == null) summary.setSgst(0.0);
        if (summary.getCess() == null) summary.setCess(0.0);
        if (summary.getTotalTax() == null || summary.getTotalTax() == 0.0) {
            summary.setTotalTax(Math.round((summary.getIgst() + summary.getCgst() + summary.getSgst() + summary.getCess()) * 100.0) / 100.0);
        }
        if (summary.getCreatedAt() == null) {
            summary.setCreatedAt(LocalDateTime.now());
        }
        return hsnSummaryRepository.save(summary);
    }

    public List<HsnSummary> getHsnSummaries(String gstin, String period, String hsnType) {
        if (period != null && !period.isBlank() && hsnType != null && !hsnType.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndHsnType(gstin, period, hsnType);
        } else if (period != null && !period.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        } else if (hsnType != null && !hsnType.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndHsnType(gstin, hsnType);
        }
        return hsnSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
    }

    public void deleteHsnSummary(String id) {
        hsnSummaryRepository.deleteById(id);
    }

    // -------------------------------------------------------------
    // Table 13: Documents Issued
    // -------------------------------------------------------------
    public List<DocumentIssued> saveDocumentsIssued(String gstin, String period, List<DocumentIssued> documents) {
        if (gstin != null && !gstin.isBlank() && period != null && !period.isBlank()) {
            documentIssuedRepository.deleteBySupplierGstinAndReturnPeriod(gstin, period);
        }
        if (documents != null && !documents.isEmpty()) {
            for (DocumentIssued doc : documents) {
                if (doc.getSupplierGstin() == null || doc.getSupplierGstin().isBlank()) {
                    doc.setSupplierGstin(gstin);
                }
                if (doc.getReturnPeriod() == null || doc.getReturnPeriod().isBlank()) {
                    doc.setReturnPeriod(period);
                }
                if (doc.getCreatedAt() == null) {
                    doc.setCreatedAt(LocalDateTime.now());
                }
                int total = doc.getTotalNumber() != null ? doc.getTotalNumber() : 0;
                int cancelled = doc.getCancelled() != null ? doc.getCancelled() : 0;
                doc.setNetIssued(total - cancelled);
            }
            return documentIssuedRepository.saveAll(documents);
        }
        return List.of();
    }

    public List<DocumentIssued> getDocumentsIssued(String gstin, String period) {
        if (gstin != null && !gstin.isBlank() && period != null && !period.isBlank()) {
            return documentIssuedRepository.findBySupplierGstinAndReturnPeriod(gstin, period);
        }
        return List.of();
    }

    public void deleteDocumentIssued(String id) {
        documentIssuedRepository.deleteById(id);
    }

    // -------------------------------------------------------------
    // Dynamic GSTR-3B Summary Calculation
    // -------------------------------------------------------------
    public String resolvePeriodCode(String p) {
        if (p == null || p.isBlank()) return "092026";
        String s = p.trim();
        if (s.matches("^\\d{6}$")) return s;
        String lower = s.toLowerCase();
        if (lower.contains("apr")) return "042026";
        if (lower.contains("may")) return "052026";
        if (lower.contains("jun")) return "062026";
        if (lower.contains("jul")) return "072026";
        if (lower.contains("aug")) return "082026";
        if (lower.contains("sep")) return "092026";
        if (lower.contains("oct")) return "102026";
        if (lower.contains("nov")) return "112026";
        if (lower.contains("dec")) return "122026";
        if (lower.contains("jan")) return "012027";
        if (lower.contains("feb")) return "022027";
        if (lower.contains("mar")) return "032027";
        return s;
    }

    public String getMonthNameFromCode(String code) {
        if (code == null) return "September";
        return switch (code) {
            case "042026" -> "April";
            case "052026" -> "May";
            case "062026" -> "June";
            case "072026" -> "July";
            case "082026" -> "August";
            case "092026" -> "September";
            case "102026" -> "October";
            case "112026" -> "November";
            case "122026" -> "December";
            case "012027" -> "January";
            case "022027" -> "February";
            case "032027" -> "March";
            default -> code;
        };
    }

    public String getGstr3bDueDate(String monthName) {
        if (monthName == null) return "20/10/2026";
        return switch (monthName.toLowerCase()) {
            case "april" -> "20/05/2026";
            case "may" -> "20/06/2026";
            case "june" -> "20/07/2026";
            case "july" -> "20/08/2026";
            case "august" -> "20/09/2026";
            case "september" -> "20/10/2026";
            case "october" -> "20/11/2026";
            case "november" -> "20/12/2026";
            case "december" -> "20/01/2027";
            case "january" -> "20/02/2027";
            case "february" -> "20/03/2027";
            case "march" -> "20/04/2027";
            default -> "20/10/2026";
        };
    }

    private boolean matchesPeriod(Invoice inv, String periodCode, String monthName) {
        if (inv == null) return false;
        String ip = inv.getReturnPeriod();
        if (ip != null && !ip.isBlank()) {
            String clean = ip.trim();
            if (clean.equalsIgnoreCase(periodCode)) return true;
            if (clean.equalsIgnoreCase(monthName)) return true;
            if (clean.toLowerCase().contains(monthName.toLowerCase())) return true;
            return false;
        }
        if (inv.getInvoiceDate() != null) {
            int month = inv.getInvoiceDate().getMonthValue();
            int year = inv.getInvoiceDate().getYear();
            String codeFromDate = String.format("%02d%04d", month, year);
            return codeFromDate.equals(periodCode);
        }
        return false;
    }

    private boolean matchesFilingPeriod(String rfPeriod, String periodCode, String monthName) {
        if (rfPeriod == null) return false;
        String clean = rfPeriod.trim();
        if (clean.equalsIgnoreCase(periodCode)) return true;
        if (clean.equalsIgnoreCase(monthName)) return true;
        if (clean.toLowerCase().contains(monthName.toLowerCase())) return true;
        return false;
    }

    private boolean isLegacyFiled(String period) {
        if (period == null || period.isBlank()) return true;
        String p = period.toLowerCase();
        return !p.contains("oct") && !p.contains("102026");
    }

    private static double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    public Gstr3bSummary getGstr3bSummary(String gstin, String period) {
        String safeGstin = gstin != null ? gstin.trim().toUpperCase() : "37AAICG1062F1ZT";
        String periodCode = resolvePeriodCode(period);
        String monthName = getMonthNameFromCode(periodCode);
        String fy = "2026-27";

        // 1. Taxpayer identity
        String legalName = "Taxpayer";
        String tradeName = "Taxpayer";
        Optional<Taxpayer> taxpayerOpt = taxpayerRepository.findByGstinIgnoreCase(safeGstin);
        if (taxpayerOpt.isPresent()) {
            Taxpayer tp = taxpayerOpt.get();
            legalName = tp.getLegalName() != null ? tp.getLegalName() : (tp.getTradeName() != null ? tp.getTradeName() : safeGstin);
            tradeName = tp.getTradeName() != null ? tp.getTradeName() : legalName;
        }

        // 2. Filing status from return_filings
        String status = "Not Filed";
        String arn = null;
        LocalDate filedDate = null;
        List<ReturnFiling> filings = returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(safeGstin);
        for (ReturnFiling f : filings) {
            if ("GSTR3B".equalsIgnoreCase(f.getReturnType()) || "GSTR-3B".equalsIgnoreCase(f.getReturnType())) {
                String rfPeriod = f.getReturnPeriod();
                if (matchesFilingPeriod(rfPeriod, periodCode, monthName)) {
                    status = "FILED".equalsIgnoreCase(f.getStatus()) ? "Filed" : f.getStatus();
                    arn = f.getArn();
                    if (f.getFiledDate() != null) {
                        filedDate = f.getFiledDate().toLocalDate();
                    }
                    break;
                }
            }
        }

        // 3. Outward Invoices strictly for this taxpayer & period
        List<Invoice> outwardList = invoiceRepository.findBySupplierGstinIgnoreCase(safeGstin).stream()
                .filter(inv -> matchesPeriod(inv, periodCode, monthName))
                .toList();

        // 4. Inward Invoices strictly for this taxpayer & period (IMS / GSTR-2B)
        List<Invoice> inwardList = invoiceRepository.findByReceiverGstinIgnoreCase(safeGstin).stream()
                .filter(inv -> matchesPeriod(inv, periodCode, monthName))
                .filter(inv -> Boolean.TRUE.equals(inv.getGstr1Filed()) || (inv.getGstr1Filed() == null && isLegacyFiled(inv.getReturnPeriod())))
                .toList();

        // --- Build Table 3.1 ---
        Gstr3bSummary.TaxAmounts a_outward = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts b_zeroRated = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts c_nilExempt = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts d_rcm = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts e_nonGst = Gstr3bSummary.TaxAmounts.zero();

        // For Table 3.2: Map by Place of Supply
        Map<String, double[]> table32UnregMap = new LinkedHashMap<>();

        // Table 3.1.1: ECO supplies
        Gstr3bSummary.TaxAmounts ecoSupplies = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts suppliesThroughEco = Gstr3bSummary.TaxAmounts.zero();

        for (Invoice inv : outwardList) {
            String type = inv.getInvoiceType() != null ? inv.getInvoiceType().toUpperCase().trim() : "B2B";
            double taxable = inv.getTaxableValue() != null ? inv.getTaxableValue() : 0.0;
            double igst = inv.getIgst() != null ? inv.getIgst() : 0.0;
            double cgst = inv.getCgst() != null ? inv.getCgst() : 0.0;
            double sgst = inv.getSgst() != null ? inv.getSgst() : 0.0;
            double cess = inv.getCess() != null ? inv.getCess() : 0.0;

            if ("CDNR".equals(type) || "CDNUR".equals(type)) {
                boolean isCredit = "Credit Note".equalsIgnoreCase(inv.getNoteType())
                        || (inv.getInvoiceNo() != null && inv.getInvoiceNo().toUpperCase().contains("CN"));
                if (isCredit) {
                    taxable = -taxable;
                    igst = -igst;
                    cgst = -cgst;
                    sgst = -sgst;
                    cess = -cess;
                }
            }

            if (type.contains("EXP") || Boolean.TRUE.equals(inv.getSezSuppliesWithPayment()) || Boolean.TRUE.equals(inv.getSezSuppliesWithoutPayment())) {
                b_zeroRated.setTaxableValue(b_zeroRated.getTaxableValue() + taxable);
                b_zeroRated.setIgst(b_zeroRated.getIgst() + igst);
                b_zeroRated.setCess(b_zeroRated.getCess() + cess);
            } else if (type.contains("NIL") || type.contains("EXEMPT") || (inv.getRatePercent() != null && inv.getRatePercent() == 0.0 && igst == 0 && cgst == 0 && sgst == 0)) {
                c_nilExempt.setTaxableValue(c_nilExempt.getTaxableValue() + taxable);
            } else if (type.contains("NON_GST")) {
                e_nonGst.setTaxableValue(e_nonGst.getTaxableValue() + taxable);
            } else if (type.contains("ECO")) {
                ecoSupplies.setTaxableValue(ecoSupplies.getTaxableValue() + taxable);
                ecoSupplies.setIgst(ecoSupplies.getIgst() + igst);
                ecoSupplies.setCgst(ecoSupplies.getCgst() + cgst);
                ecoSupplies.setSgst(ecoSupplies.getSgst() + sgst);
                ecoSupplies.setCess(ecoSupplies.getCess() + cess);
            } else {
                a_outward.setTaxableValue(a_outward.getTaxableValue() + taxable);
                a_outward.setIgst(a_outward.getIgst() + igst);
                a_outward.setCgst(a_outward.getCgst() + cgst);
                a_outward.setSgst(a_outward.getSgst() + sgst);
                a_outward.setCess(a_outward.getCess() + cess);

                // Table 3.2: Inter-state supplies to unregistered persons
                boolean isUnregistered = "B2C_LARGE".equals(type) || "B2C_SMALL".equals(type) || "CDNUR".equals(type);
                boolean isInterstate = igst > 0 || (inv.getSupplyType() != null && inv.getSupplyType().toLowerCase().contains("inter"));
                if (isUnregistered && isInterstate) {
                    String pos = inv.getPlaceOfSupply() != null ? inv.getPlaceOfSupply() : (inv.getPosCode() != null ? inv.getPosCode() : "Other State");
                    table32UnregMap.merge(pos, new double[]{taxable, igst}, (o, n) -> new double[]{o[0] + n[0], o[1] + n[1]});
                }
            }
        }

        // Inward RCM supplies for Table 3.1(d)
        for (Invoice inv : inwardList) {
            if (Boolean.TRUE.equals(inv.getReverseCharge())) {
                double taxable = inv.getTaxableValue() != null ? inv.getTaxableValue() : 0.0;
                double igst = inv.getIgst() != null ? inv.getIgst() : 0.0;
                double cgst = inv.getCgst() != null ? inv.getCgst() : 0.0;
                double sgst = inv.getSgst() != null ? inv.getSgst() : 0.0;
                double cess = inv.getCess() != null ? inv.getCess() : 0.0;

                d_rcm.setTaxableValue(d_rcm.getTaxableValue() + taxable);
                d_rcm.setIgst(d_rcm.getIgst() + igst);
                d_rcm.setCgst(d_rcm.getCgst() + cgst);
                d_rcm.setSgst(d_rcm.getSgst() + sgst);
                d_rcm.setCess(d_rcm.getCess() + cess);
            }
        }

        a_outward.roundAll();
        b_zeroRated.roundAll();
        c_nilExempt.roundAll();
        d_rcm.roundAll();
        e_nonGst.roundAll();

        Gstr3bSummary.TaxAmounts total31 = Gstr3bSummary.TaxAmounts.builder()
                .taxableValue(round2(a_outward.getTaxableValue() + b_zeroRated.getTaxableValue() + c_nilExempt.getTaxableValue() + d_rcm.getTaxableValue() + e_nonGst.getTaxableValue()))
                .igst(round2(a_outward.getIgst() + b_zeroRated.getIgst() + d_rcm.getIgst()))
                .cgst(round2(a_outward.getCgst() + d_rcm.getCgst()))
                .sgst(round2(a_outward.getSgst() + d_rcm.getSgst()))
                .cess(round2(a_outward.getCess() + b_zeroRated.getCess() + d_rcm.getCess()))
                .build();
        total31.setTotalTax(round2(total31.getIgst() + total31.getCgst() + total31.getSgst() + total31.getCess()));

        Gstr3bSummary.Table31Data table31Data = Gstr3bSummary.Table31Data.builder()
                .outwardTaxable(a_outward)
                .zeroRated(b_zeroRated)
                .nilExempt(c_nilExempt)
                .inwardReverseCharge(d_rcm)
                .nonGst(e_nonGst)
                .total(total31)
                .build();

        // Table 3.1.1
        ecoSupplies.roundAll();
        suppliesThroughEco.roundAll();
        Gstr3bSummary.TaxAmounts total311 = Gstr3bSummary.TaxAmounts.builder()
                .taxableValue(round2(ecoSupplies.getTaxableValue() + suppliesThroughEco.getTaxableValue()))
                .igst(round2(ecoSupplies.getIgst() + suppliesThroughEco.getIgst()))
                .cgst(round2(ecoSupplies.getCgst() + suppliesThroughEco.getCgst()))
                .sgst(round2(ecoSupplies.getSgst() + suppliesThroughEco.getSgst()))
                .cess(round2(ecoSupplies.getCess() + suppliesThroughEco.getCess()))
                .build();
        total311.setTotalTax(round2(total311.getIgst() + total311.getCgst() + total311.getSgst() + total311.getCess()));

        Gstr3bSummary.Table311Data table311Data = Gstr3bSummary.Table311Data.builder()
                .suppliesEcoPays(ecoSupplies)
                .suppliesThroughEco(suppliesThroughEco)
                .total(total311)
                .build();

        // Table 3.2
        List<Gstr3bSummary.Table32Item> unregItems = new ArrayList<>();
        double total32Taxable = 0.0;
        double total32Igst = 0.0;
        for (Map.Entry<String, double[]> entry : table32UnregMap.entrySet()) {
            double tx = round2(entry.getValue()[0]);
            double ig = round2(entry.getValue()[1]);
            total32Taxable += tx;
            total32Igst += ig;
            unregItems.add(Gstr3bSummary.Table32Item.builder()
                    .placeOfSupply(entry.getKey())
                    .taxableValue(tx)
                    .igst(ig)
                    .build());
        }
        Gstr3bSummary.Table32Data table32Data = Gstr3bSummary.Table32Data.builder()
                .suppliesToUnregistered(unregItems)
                .suppliesToComposition(new ArrayList<>())
                .suppliesToUin(new ArrayList<>())
                .totalTaxableValue(round2(total32Taxable))
                .totalIgst(round2(total32Igst))
                .build();

        // --- Build Table 4: Eligible ITC ---
        Gstr3bSummary.TaxAmounts itcImpGoods = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts itcImpServices = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts itcRcm = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts itcIsd = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts itcAllOther = Gstr3bSummary.TaxAmounts.zero();
        Gstr3bSummary.TaxAmounts itcReversedOthers = Gstr3bSummary.TaxAmounts.zero();

        for (Invoice inv : inwardList) {
            String imsStat = inv.getImsStatus() != null ? inv.getImsStatus().toUpperCase() : "NO_ACTION";
            String type = inv.getInvoiceType() != null ? inv.getInvoiceType().toUpperCase() : "B2B";
            String source = inv.getSource() != null ? inv.getSource().toUpperCase() : "";

            double taxable = inv.getTaxableValue() != null ? inv.getTaxableValue() : 0.0;
            double igst = inv.getIgst() != null ? inv.getIgst() : 0.0;
            double cgst = inv.getCgst() != null ? inv.getCgst() : 0.0;
            double sgst = inv.getSgst() != null ? inv.getSgst() : 0.0;
            double cess = inv.getCess() != null ? inv.getCess() : 0.0;

            if ("CDNR".equals(type) || "CDNUR".equals(type)) {
                boolean isCredit = "Credit Note".equalsIgnoreCase(inv.getNoteType())
                        || (inv.getInvoiceNo() != null && inv.getInvoiceNo().toUpperCase().contains("CN"));
                if (isCredit) {
                    igst = -igst;
                    cgst = -cgst;
                    sgst = -sgst;
                    cess = -cess;
                }
            }

            if ("REJECTED".equalsIgnoreCase(imsStat)) {
                itcReversedOthers.setIgst(itcReversedOthers.getIgst() + Math.abs(igst));
                itcReversedOthers.setCgst(itcReversedOthers.getCgst() + Math.abs(cgst));
                itcReversedOthers.setSgst(itcReversedOthers.getSgst() + Math.abs(sgst));
                itcReversedOthers.setCess(itcReversedOthers.getCess() + Math.abs(cess));
            } else if ("ACCEPTED".equalsIgnoreCase(imsStat) || "NO_ACTION".equalsIgnoreCase(imsStat)) {
                if (type.contains("IMP") || source.contains("ICEGATE")) {
                    if (type.contains("SERVICE") || type.contains("IMPS")) {
                        itcImpServices.setTaxableValue(itcImpServices.getTaxableValue() + taxable);
                        itcImpServices.setIgst(itcImpServices.getIgst() + igst);
                        itcImpServices.setCess(itcImpServices.getCess() + cess);
                    } else {
                        itcImpGoods.setTaxableValue(itcImpGoods.getTaxableValue() + taxable);
                        itcImpGoods.setIgst(itcImpGoods.getIgst() + igst);
                        itcImpGoods.setCess(itcImpGoods.getCess() + cess);
                    }
                } else if (Boolean.TRUE.equals(inv.getReverseCharge())) {
                    itcRcm.setTaxableValue(itcRcm.getTaxableValue() + taxable);
                    itcRcm.setIgst(itcRcm.getIgst() + igst);
                    itcRcm.setCgst(itcRcm.getCgst() + cgst);
                    itcRcm.setSgst(itcRcm.getSgst() + sgst);
                    itcRcm.setCess(itcRcm.getCess() + cess);
                } else if (type.contains("ISD") || source.contains("GSTR-6")) {
                    itcIsd.setTaxableValue(itcIsd.getTaxableValue() + taxable);
                    itcIsd.setIgst(itcIsd.getIgst() + igst);
                    itcIsd.setCgst(itcIsd.getCgst() + cgst);
                    itcIsd.setSgst(itcIsd.getSgst() + sgst);
                    itcIsd.setCess(itcIsd.getCess() + cess);
                } else {
                    itcAllOther.setTaxableValue(itcAllOther.getTaxableValue() + taxable);
                    itcAllOther.setIgst(itcAllOther.getIgst() + igst);
                    itcAllOther.setCgst(itcAllOther.getCgst() + cgst);
                    itcAllOther.setSgst(itcAllOther.getSgst() + sgst);
                    itcAllOther.setCess(itcAllOther.getCess() + cess);
                }
            }
        }

        itcImpGoods.roundAll();
        itcImpServices.roundAll();
        itcRcm.roundAll();
        itcIsd.roundAll();
        itcAllOther.roundAll();
        itcReversedOthers.roundAll();

        Gstr3bSummary.TaxAmounts totalAvailableItc = Gstr3bSummary.TaxAmounts.builder()
                .igst(round2(itcImpGoods.getIgst() + itcImpServices.getIgst() + itcRcm.getIgst() + itcIsd.getIgst() + itcAllOther.getIgst()))
                .cgst(round2(itcRcm.getCgst() + itcIsd.getCgst() + itcAllOther.getCgst()))
                .sgst(round2(itcRcm.getSgst() + itcIsd.getSgst() + itcAllOther.getSgst()))
                .cess(round2(itcImpGoods.getCess() + itcImpServices.getCess() + itcRcm.getCess() + itcIsd.getCess() + itcAllOther.getCess()))
                .build();
        totalAvailableItc.setTotalTax(round2(totalAvailableItc.getIgst() + totalAvailableItc.getCgst() + totalAvailableItc.getSgst() + totalAvailableItc.getCess()));

        Gstr3bSummary.TaxAmounts netItc = Gstr3bSummary.TaxAmounts.builder()
                .igst(round2(Math.max(0.0, totalAvailableItc.getIgst() - itcReversedOthers.getIgst())))
                .cgst(round2(Math.max(0.0, totalAvailableItc.getCgst() - itcReversedOthers.getCgst())))
                .sgst(round2(Math.max(0.0, totalAvailableItc.getSgst() - itcReversedOthers.getSgst())))
                .cess(round2(Math.max(0.0, totalAvailableItc.getCess() - itcReversedOthers.getCess())))
                .build();
        netItc.setTotalTax(round2(netItc.getIgst() + netItc.getCgst() + netItc.getSgst() + netItc.getCess()));

        Gstr3bSummary.Table4Data table4Data = Gstr3bSummary.Table4Data.builder()
                .importGoods(itcImpGoods)
                .importServices(itcImpServices)
                .inwardReverseCharge(itcRcm)
                .isd(itcIsd)
                .allOtherItc(itcAllOther)
                .totalItcAvailable(totalAvailableItc)
                .reversedRule38_42_43(Gstr3bSummary.TaxAmounts.zero())
                .reversedOthers(itcReversedOthers)
                .totalItcReversed(itcReversedOthers)
                .netItc(netItc)
                .ineligibleAsPer17_5(Gstr3bSummary.TaxAmounts.zero())
                .ineligibleOthers(Gstr3bSummary.TaxAmounts.zero())
                .build();

        // Table 5: Inward Nil / Exempt
        Gstr3bSummary.Table5Data table5Data = Gstr3bSummary.Table5Data.builder()
                .interStateSupplies(0.0)
                .intraStateSupplies(0.0)
                .nonGstSupplies(0.0)
                .build();

        // Table 5.1: Interest & Late fee (0.00 if timely)
        Gstr3bSummary.Table51Data table51Data = Gstr3bSummary.Table51Data.builder()
                .interestIgst(0.0)
                .interestCgst(0.0)
                .interestSgst(0.0)
                .interestCess(0.0)
                .lateFeeCgst(0.0)
                .lateFeeSgst(0.0)
                .totalInterest(0.0)
                .totalLateFee(0.0)
                .build();

        // --- Offset & Set-off against Ledgers ---
        double igstLiab = total31.getIgst();
        double cgstLiab = total31.getCgst();
        double sgstLiab = total31.getSgst();
        double cessLiab = total31.getCess();

        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(safeGstin).orElseGet(() -> Ledger.builder().build());

        // Available credit balance: combination of existing credit ledger + current period eligible ITC
        double igstCredit = (ledger.getCreditLedger() != null && ledger.getCreditLedger().getIgst() != null ? ledger.getCreditLedger().getIgst() : 0.0) + netItc.getIgst();
        double cgstCredit = (ledger.getCreditLedger() != null && ledger.getCreditLedger().getCgst() != null ? ledger.getCreditLedger().getCgst() : 0.0) + netItc.getCgst();
        double sgstCredit = (ledger.getCreditLedger() != null && ledger.getCreditLedger().getSgst() != null ? ledger.getCreditLedger().getSgst() : 0.0) + netItc.getSgst();
        double cessCredit = (ledger.getCreditLedger() != null && ledger.getCreditLedger().getCess() != null ? ledger.getCreditLedger().getCess() : 0.0) + netItc.getCess();

        double igstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getIgst() != null ? ledger.getCashLedger().getIgst().getTax() : 0.0;
        double cgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getCgst() != null ? ledger.getCashLedger().getCgst().getTax() : 0.0;
        double sgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getSgst() != null ? ledger.getCashLedger().getSgst().getTax() : 0.0;
        double cessCash = ledger.getCashLedger() != null && ledger.getCashLedger().getCess() != null ? ledger.getCashLedger().getCess().getTax() : 0.0;

        GstTaxCalculationService.OffsetResult offset = taxCalculationService.computeItcOffset(
                igstLiab, cgstLiab, sgstLiab,
                igstCredit, cgstCredit, sgstCredit,
                igstCash, cgstCash, sgstCash
        );

        Gstr3bSummary.OffsetSummary offsetSummary = Gstr3bSummary.OffsetSummary.builder()
                .totalLiability(total31)
                .availableCreditLedger(Gstr3bSummary.TaxAmounts.builder()
                        .igst(round2(igstCredit)).cgst(round2(cgstCredit)).sgst(round2(sgstCredit)).cess(round2(cessCredit))
                        .totalTax(round2(igstCredit + cgstCredit + sgstCredit + cessCredit)).build())
                .availableCashLedger(Gstr3bSummary.TaxAmounts.builder()
                        .igst(round2(igstCash)).cgst(round2(cgstCash)).sgst(round2(sgstCash)).cess(round2(cessCash))
                        .totalTax(round2(igstCash + cgstCash + sgstCash + cessCash)).build())
                .paidViaItc(Gstr3bSummary.TaxAmounts.builder()
                        .igst(round2(offset.getIgstPaidByIgstItc() + offset.getIgstPaidByCgstItc() + offset.getIgstPaidBySgstItc()))
                        .cgst(round2(offset.getCgstPaidByIgstItc() + offset.getCgstPaidByCgstItc()))
                        .sgst(round2(offset.getSgstPaidByIgstItc() + offset.getSgstPaidBySgstItc()))
                        .cess(0.0)
                        .totalTax(round2(offset.getTotalIgstItcUsed() + offset.getTotalCgstItcUsed() + offset.getTotalSgstItcUsed()))
                        .build())
                .netCashPayable(Gstr3bSummary.TaxAmounts.builder()
                        .igst(round2(offset.getIgstCashRequired()))
                        .cgst(round2(offset.getCgstCashRequired()))
                        .sgst(round2(offset.getSgstCashRequired()))
                        .cess(round2(cessLiab))
                        .totalTax(round2(offset.getIgstCashRequired() + offset.getCgstCashRequired() + offset.getSgstCashRequired() + cessLiab))
                        .build())
                .cashShortfall(Gstr3bSummary.TaxAmounts.builder()
                        .igst(round2(offset.getIgstCashShortfall()))
                        .cgst(round2(offset.getCgstCashShortfall()))
                        .sgst(round2(offset.getSgstCashShortfall()))
                        .cess(round2(Math.max(0.0, cessLiab - cessCash)))
                        .totalTax(round2(offset.getTotalShortfall()))
                        .build())
                .totalShortfall(round2(offset.getTotalShortfall()))
                .canFileWithoutChallan(offset.isCanFileWithoutChallan())
                .build();

        return Gstr3bSummary.builder()
                .gstin(safeGstin)
                .legalName(legalName)
                .tradeName(tradeName)
                .period(period != null ? period : monthName)
                .periodCode(periodCode)
                .monthName(monthName)
                .financialYear(fy)
                .status(status)
                .dueDate(getGstr3bDueDate(monthName))
                .arn(arn)
                .filedDate(filedDate)
                .table31(table31Data)
                .table311(table311Data)
                .table32(table32Data)
                .table4(table4Data)
                .table5(table5Data)
                .table51(table51Data)
                .offsetSummary(offsetSummary)
                .build();
    }

    // -------------------------------------------------------------
    // GSTR-3B Offset & Filing
    // -------------------------------------------------------------
    public GstTaxCalculationService.OffsetResult calculateGstr3bOffset(String gstin, double igstLiab, double cgstLiab, double sgstLiab) {
        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin)
                .orElseGet(() -> Ledger.builder().build());

        double igstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getIgst() != null ? ledger.getCreditLedger().getIgst() : 0.0;
        double cgstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getCgst() != null ? ledger.getCreditLedger().getCgst() : 0.0;
        double sgstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getSgst() != null ? ledger.getCreditLedger().getSgst() : 0.0;

        double igstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getIgst() != null ? ledger.getCashLedger().getIgst().getTax() : 0.0;
        double cgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getCgst() != null ? ledger.getCashLedger().getCgst().getTax() : 0.0;
        double sgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getSgst() != null ? ledger.getCashLedger().getSgst().getTax() : 0.0;

        return taxCalculationService.computeItcOffset(
                igstLiab, cgstLiab, sgstLiab,
                igstCredit, cgstCredit, sgstCredit,
                igstCash, cgstCash, sgstCash
        );
    }

    public ReturnFiling fileGstr3b(String gstin, String period, String fy, double igstLiab, double cgstLiab, double sgstLiab, String mode) {
        GstTaxCalculationService.OffsetResult offset = calculateGstr3bOffset(gstin, igstLiab, cgstLiab, sgstLiab);

        if (!offset.isCanFileWithoutChallan()) {
            throw new IllegalStateException("Insufficient Electronic Cash Ledger balance! Shortfall: ₹" + offset.getTotalShortfall() + ". Please generate and pay challan first.");
        }

        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin).orElseThrow();

        if (ledger.getCreditLedger() != null) {
            ledger.getCreditLedger().setIgst(Math.max(0.0, ledger.getCreditLedger().getIgst() - offset.getTotalIgstItcUsed()));
            ledger.getCreditLedger().setCgst(Math.max(0.0, ledger.getCreditLedger().getCgst() - offset.getTotalCgstItcUsed()));
            ledger.getCreditLedger().setSgst(Math.max(0.0, ledger.getCreditLedger().getSgst() - offset.getTotalSgstItcUsed()));
        }

        if (ledger.getCashLedger() != null) {
            debitCashTax(ledger.getCashLedger().getIgst(), offset.getIgstCashRequired());
            debitCashTax(ledger.getCashLedger().getCgst(), offset.getCgstCashRequired());
            debitCashTax(ledger.getCashLedger().getSgst(), offset.getSgstCashRequired());
        }

        ledger.setUpdatedAt(LocalDateTime.now());
        ledgerRepository.save(ledger);

        String statePrefix = gstin.length() >= 2 ? gstin.substring(0, 2) : "27";
        String arn = "AA" + statePrefix + "0526" + String.format("%07d", random.nextInt(10000000));

        double totalLiab = igstLiab + cgstLiab + sgstLiab;
        double totalItcUsed = offset.getTotalIgstItcUsed() + offset.getTotalCgstItcUsed() + offset.getTotalSgstItcUsed();
        double totalCashUsed = offset.getIgstCashRequired() + offset.getCgstCashRequired() + offset.getSgstCashRequired();

        ReturnFiling filing = ReturnFiling.builder()
                .arn(arn)
                .gstin(gstin)
                .returnType("GSTR3B")
                .returnPeriod(period != null ? period : "May 2026")
                .financialYear(fy != null ? fy : "2026-27")
                .filedDate(LocalDateTime.now())
                .status("FILED")
                .verificationMode(mode != null ? mode : "EVC_OTP")
                .totalTaxLiability(totalLiab)
                .itcClaimed(totalItcUsed)
                .taxPaidCash(totalCashUsed)
                .taxPaidItc(totalItcUsed)
                .build();

        return returnFilingRepository.save(filing);
    }

    public ReturnFiling fileGstr1(String gstin, String period, String fy, double totalTaxable, double totalTax, String mode, String requestedArn) {
        return fileGstr1(gstin, period, fy, totalTaxable, totalTax, mode, requestedArn, null);
    }

    public ReturnFiling fileGstr1(String gstin, String period, String fy, double totalTaxable, double totalTax, String mode, String requestedArn, LocalDate filingDate) {
        String statePrefix = (gstin != null && gstin.length() >= 2) ? gstin.substring(0, 2) : "27";
        String arn = (requestedArn != null && !requestedArn.isBlank())
                ? requestedArn
                : ("AA" + statePrefix + "1026" + String.format("%07d", random.nextInt(10000000)));

        LocalDate effectiveFilingDate = (filingDate != null) ? filingDate : LocalDate.now();

        ReturnFiling filing = ReturnFiling.builder()
                .arn(arn)
                .gstin(gstin)
                .returnType("GSTR1")
                .returnPeriod(period != null ? period : "October 2026")
                .financialYear(fy != null ? fy : "2026-27")
                .filedDate(effectiveFilingDate.atStartOfDay())
                .status("FILED")
                .verificationMode(mode != null ? mode : "EVC_OTP")
                .totalOutwardTaxable(totalTaxable)
                .totalTaxLiability(totalTax)
                .itcClaimed(0.0)
                .taxPaidCash(0.0)
                .taxPaidItc(0.0)
                .build();

        ReturnFiling savedFiling = returnFilingRepository.save(filing);

        // Core business logic: update outward records for this supplier to FILED so they now route into recipients' IMS
        try {
            List<Invoice> outwardInvoices = invoiceRepository.findBySupplierGstinIgnoreCase(gstin);
            for (Invoice inv : outwardInvoices) {
                boolean match = true;
                if (period != null && !period.isBlank() && inv.getReturnPeriod() != null && !inv.getReturnPeriod().isBlank()) {
                    String cleanP1 = period.replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
                    String cleanP2 = inv.getReturnPeriod().replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
                    match = cleanP1.contains(cleanP2) || cleanP2.contains(cleanP1)
                            || (cleanP1.contains("oct") && (cleanP2.contains("oct") || cleanP2.contains("102026")))
                            || (cleanP1.contains("102026") && (cleanP2.contains("oct") || cleanP2.contains("102026")));
                }
                if (match) {
                    inv.setGstr1Filed(true);
                    inv.setFilingDate(effectiveFilingDate);
                    if (inv.getSource() == null || inv.getSource().isBlank() || "Portal / Manual".equalsIgnoreCase(inv.getSource())) {
                        inv.setSource("GSTR-1/IFF");
                    }
                    invoiceRepository.save(inv);
                }
            }
        } catch (Exception ex) {
            log.error("Failed to update outward invoices to gstr1Filed=true: {}", ex.getMessage());
        }

        return savedFiling;
    }

    private void debitCashTax(Ledger.HeadBreakdown head, double debitAmount) {
        if (head != null && head.getTax() != null) {
            head.setTax(Math.max(0.0, Math.round((head.getTax() - debitAmount) * 100.0) / 100.0));
        }
    }

    public void normalizeInvoiceSourceAndFilingDate(Invoice inv) {
        if (inv == null) return;
        if (inv.getFilingDate() == null || LocalDate.of(2026, 10, 10).equals(inv.getFilingDate())) {
            String p = inv.getReturnPeriod();
            boolean isOct = p != null && (p.toLowerCase().contains("oct") || p.contains("102026"));
            inv.setFilingDate(isOct ? LocalDate.now() : LocalDate.of(2026, 10, 11));
        }
        if (inv.getSource() == null || inv.getSource().isBlank() || "Portal / Manual".equalsIgnoreCase(inv.getSource())) {
            String type = inv.getInvoiceType() != null ? inv.getInvoiceType().toUpperCase() : "B2B";
            if (type.contains("ISD")) {
                inv.setSource("GSTR-6");
            } else if (type.contains("IMP") || type.contains("ICEGATE")) {
                inv.setSource("ICEGATE");
            } else if (type.contains("ECO")) {
                inv.setSource("ECO");
            } else {
                inv.setSource("GSTR-1/IFF");
            }
        }
    }
}
