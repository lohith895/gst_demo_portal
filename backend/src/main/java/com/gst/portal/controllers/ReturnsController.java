package com.gst.portal.controllers;

import com.gst.portal.models.DocumentIssued;
import com.gst.portal.models.Gstr3bSummary;
import com.gst.portal.models.HsnSummary;
import com.gst.portal.models.Invoice;
import com.gst.portal.models.NilRatedSummary;
import com.gst.portal.models.ReturnFiling;
import com.gst.portal.repositories.ReturnFilingRepository;
import com.gst.portal.services.GstTaxCalculationService;
import com.gst.portal.services.ReturnsService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
public class ReturnsController {

    private final ReturnsService returnsService;
    private final ReturnFilingRepository returnFilingRepository;
    private final GstTaxCalculationService taxCalculationService;
    private final com.gst.portal.services.DataSeederService dataSeederService;

    @PostMapping("/gstr1/seed-educational")
    public ResponseEntity<?> seedEducationalTaxpayersGstr1() {
        dataSeederService.seedOrUpdateEducationalTaxpayersAndGstr1();
        return ResponseEntity.ok(java.util.Map.of("message", "Educational taxpayers and GSTR-1 records successfully updated in database."));
    }

    @GetMapping("/gstr1/seed-educational")
    public ResponseEntity<?> getSeedEducationalTaxpayersGstr1() {
        dataSeederService.seedOrUpdateEducationalTaxpayersAndGstr1();
        return ResponseEntity.ok(java.util.Map.of("message", "Educational taxpayers and GSTR-1 records successfully updated in database."));
    }

    // -------------------------------------------------------------
    // Table 4: B2B, SEZ, DE Invoices (4A, 4B, 6B, 6C)
    // -------------------------------------------------------------
    @GetMapping("/gstr1")
    public List<Invoice> getGstr1Invoices(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getOutwardInvoices(gstin, period);
    }

    @PostMapping("/gstr1/invoices")
    public Invoice addGstr1Invoice(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1Invoice(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/invoices/{id}")
    public ResponseEntity<?> deleteGstr1Invoice(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/gstr1/reset")
    public ResponseEntity<?> resetGstr1(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        returnsService.resetGstr1(gstin, period);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 5: B2C (Large) Invoices (B2CL)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/b2cl")
    public List<Invoice> getGstr1B2clInvoices(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getB2clInvoices(gstin, period);
    }

    @PostMapping("/gstr1/b2cl")
    public Invoice addGstr1B2clInvoice(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1B2clInvoice(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/b2cl/{id}")
    public ResponseEntity<?> deleteGstr1B2clInvoice(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 6A: Exports Invoices (EXP)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/exp")
    public List<Invoice> getGstr1ExportInvoices(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getExportInvoices(gstin, period);
    }

    @PostMapping("/gstr1/exp")
    public Invoice addGstr1ExportInvoice(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1ExportInvoice(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/exp/{id}")
    public ResponseEntity<?> deleteGstr1ExportInvoice(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 7: B2C (Others) (B2CS)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/b2cs")
    public List<Invoice> getGstr1B2csRecords(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getB2csRecords(gstin, period);
    }

    @PostMapping("/gstr1/b2cs")
    public Invoice addGstr1B2csRecord(
            @RequestBody Invoice record,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1B2csRecord(record, supplierState);
    }

    @DeleteMapping("/gstr1/b2cs/{id}")
    public ResponseEntity<?> deleteGstr1B2csRecord(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 8: Nil Rated Supplies (8A, 8B, 8C, 8D)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/nil")
    public NilRatedSummary getGstr1Nil(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getNilRatedSummary(gstin, period);
    }

    @PostMapping("/gstr1/nil")
    public NilRatedSummary saveGstr1Nil(@RequestBody NilRatedSummary summary) {
        return returnsService.saveNilRatedSummary(summary);
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Registered) (CDNR)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/cdnr")
    public List<Invoice> getGstr1CdnrNotes(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getCdnrNotes(gstin, period);
    }

    @PostMapping("/gstr1/cdnr")
    public Invoice addGstr1CdnrNote(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1CdnrNote(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/cdnr/{id}")
    public ResponseEntity<?> deleteGstr1CdnrNote(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Unregistered) (CDNUR)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/cdnur")
    public List<Invoice> getGstr1CdnurNotes(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getCdnurNotes(gstin, period);
    }

    @PostMapping("/gstr1/cdnur")
    public Invoice addGstr1CdnurNote(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "27") String supplierState) {
        return returnsService.addGstr1CdnurNote(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/cdnur/{id}")
    public ResponseEntity<?> deleteGstr1CdnurNote(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 11A: Tax Liability (Advances Received)
    // -------------------------------------------------------------
    @GetMapping("/gstr1/advances")
    public List<Invoice> getGstr1Advances(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getAdvanceReceivedNotes(gstin, period);
    }

    @PostMapping("/gstr1/advances")
    public Invoice addGstr1Advance(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "37") String supplierState) {
        return returnsService.addGstr1Advance(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/advances/{id}")
    public ResponseEntity<?> deleteGstr1Advance(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 11B: Adjustment of Advances
    // -------------------------------------------------------------
    @GetMapping("/gstr1/advance-adjustments")
    public List<Invoice> getGstr1AdvanceAdjustments(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getAdvanceAdjustmentNotes(gstin, period);
    }

    @PostMapping("/gstr1/advance-adjustments")
    public Invoice addGstr1AdvanceAdjustment(
            @RequestBody Invoice invoice,
            @RequestParam(defaultValue = "37") String supplierState) {
        return returnsService.addGstr1AdvanceAdjustment(invoice, supplierState);
    }

    @DeleteMapping("/gstr1/advance-adjustments/{id}")
    public ResponseEntity<?> deleteGstr1AdvanceAdjustment(@PathVariable String id) {
        returnsService.deleteInvoice(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 12: HSN-wise summary of outward supplies
    // -------------------------------------------------------------
    @GetMapping("/gstr1/hsn")
    public List<HsnSummary> getGstr1HsnSummaries(
            @RequestParam String gstin,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String hsnType) {
        return returnsService.getHsnSummaries(gstin, period, hsnType);
    }

    @PostMapping("/gstr1/hsn")
    public HsnSummary saveGstr1HsnSummary(@RequestBody HsnSummary summary) {
        return returnsService.saveHsnSummary(summary);
    }

    @DeleteMapping("/gstr1/hsn/{id}")
    public ResponseEntity<?> deleteGstr1HsnSummary(@PathVariable String id) {
        returnsService.deleteHsnSummary(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // Table 13: Documents issued during the tax period
    // -------------------------------------------------------------
    @GetMapping("/gstr1/docs")
    public List<DocumentIssued> getGstr1DocumentsIssued(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getDocumentsIssued(gstin, period);
    }

    @PostMapping("/gstr1/docs")
    public List<DocumentIssued> saveGstr1DocumentsIssued(
            @RequestParam String gstin,
            @RequestParam String period,
            @RequestBody List<DocumentIssued> documents) {
        return returnsService.saveDocumentsIssued(gstin, period, documents);
    }

    @DeleteMapping("/gstr1/docs/{id}")
    public ResponseEntity<?> deleteGstr1DocumentIssued(@PathVariable String id) {
        returnsService.deleteDocumentIssued(id);
        return ResponseEntity.ok().build();
    }

    // -------------------------------------------------------------
    // GSTR-2B & IMS
    // -------------------------------------------------------------
    @GetMapping("/gstr2b")
    public List<Invoice> getGstr2bInvoices(
            @RequestParam String gstin,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String table) {
        return returnsService.getInwardInvoices(gstin, period, table);
    }

    @GetMapping("/gstr2a/json")
    public Map<String, Object> getGstr2aJson(
            @RequestParam(required = false) String gstin,
            @RequestParam(required = false, defaultValue = "102026") String period) {
        return returnsService.generateGstr2aJson(gstin, period);
    }

    @PostMapping("/ims/{invoiceId}/status")
    public Invoice updateImsStatus(
            @PathVariable String invoiceId,
            @RequestParam String status) {
        return returnsService.updateImsStatus(invoiceId, status);
    }

    // -------------------------------------------------------------
    // Tax Calculation & GSTR-3B
    // -------------------------------------------------------------
    @Data
    public static class TaxCalculationRequest {
        private Double taxableValue;
        private Double ratePercent;
        private String supplyType;
        private String supplierState;
        private String placeOfSupply;
    }

    @PostMapping("/calculate-tax")
    public GstTaxCalculationService.TaxBreakdown calculateTaxPost(@RequestBody TaxCalculationRequest request) {
        return taxCalculationService.calculateTax(
                request.getTaxableValue(),
                request.getRatePercent(),
                request.getSupplierState(),
                request.getPlaceOfSupply(),
                request.getSupplyType()
        );
    }

    @GetMapping("/calculate-tax")
    public GstTaxCalculationService.TaxBreakdown calculateTaxGet(
            @RequestParam(defaultValue = "0.0") Double taxableValue,
            @RequestParam(defaultValue = "18.0") Double ratePercent,
            @RequestParam(required = false) String supplyType,
            @RequestParam(required = false, defaultValue = "27") String supplierState,
            @RequestParam(required = false) String placeOfSupply) {
        return taxCalculationService.calculateTax(
                taxableValue,
                ratePercent,
                supplierState,
                placeOfSupply,
                supplyType
        );
    }

    @Data
    public static class OffsetPreviewRequest {
        private String gstin;
        private double igstLiab;
        private double cgstLiab;
        private double sgstLiab;
    }

    @GetMapping("/gstr3b/summary")
    public Gstr3bSummary getGstr3bSummary(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getGstr3bSummary(gstin, period);
    }

    @PostMapping("/gstr3b/preview-offset")
    public GstTaxCalculationService.OffsetResult previewOffset(@RequestBody OffsetPreviewRequest request) {
        return returnsService.calculateGstr3bOffset(
                request.getGstin(),
                request.getIgstLiab(),
                request.getCgstLiab(),
                request.getSgstLiab()
        );
    }

    @Data
    public static class FileGstr3bRequest {
        private String gstin;
        private String period;
        private String fy;
        private double igstLiab;
        private double cgstLiab;
        private double sgstLiab;
        private String verificationMode;
    }

    @PostMapping("/gstr3b/file")
    public ResponseEntity<?> fileGstr3b(@RequestBody FileGstr3bRequest request) {
        try {
            ReturnFiling filing = returnsService.fileGstr3b(
                    request.getGstin(),
                    request.getPeriod(),
                    request.getFy(),
                    request.getIgstLiab(),
                    request.getCgstLiab(),
                    request.getSgstLiab(),
                    request.getVerificationMode()
            );
            return ResponseEntity.ok(filing);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/gstr3b/reset")
    public ResponseEntity<?> resetGstr3b(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        returnsService.resetGstr3b(gstin, period);
        return ResponseEntity.ok().build();
    }

    @Data
    public static class FileGstr1Request {
        private String gstin;
        private String period;
        private String fy;
        private Double totalOutwardTaxable;
        private Double totalTaxLiability;
        private String verificationMode;
        private String arn;
        @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
        private LocalDate filingDate;
    }

    @PostMapping("/gstr1/file")
    public ResponseEntity<?> fileGstr1(@RequestBody FileGstr1Request request) {
        try {
            ReturnFiling filing = returnsService.fileGstr1(
                    request.getGstin(),
                    request.getPeriod(),
                    request.getFy(),
                    request.getTotalOutwardTaxable() != null ? request.getTotalOutwardTaxable() : 0.0,
                    request.getTotalTaxLiability() != null ? request.getTotalTaxLiability() : 0.0,
                    request.getVerificationMode(),
                    request.getArn(),
                    request.getFilingDate()
            );
            return ResponseEntity.ok(filing);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/filings")
    public List<ReturnFiling> getFilingsHistory(@RequestParam String gstin) {
        return returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(gstin);
    }
}
