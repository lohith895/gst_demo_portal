package com.gst.portal.controllers;

import com.gst.portal.models.Invoice;
import com.gst.portal.models.ReturnFiling;
import com.gst.portal.repositories.ReturnFilingRepository;
import com.gst.portal.services.GstTaxCalculationService;
import com.gst.portal.services.ReturnsService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
public class ReturnsController {

    private final ReturnsService returnsService;
    private final ReturnFilingRepository returnFilingRepository;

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

    @GetMapping("/gstr2b")
    public List<Invoice> getGstr2bInvoices(
            @RequestParam String gstin,
            @RequestParam(required = false) String period) {
        return returnsService.getInwardInvoices(gstin, period);
    }

    @PostMapping("/ims/{invoiceId}/status")
    public Invoice updateImsStatus(
            @PathVariable String invoiceId,
            @RequestParam String status) {
        return returnsService.updateImsStatus(invoiceId, status);
    }

    @Data
    public static class OffsetPreviewRequest {
        private String gstin;
        private double igstLiab;
        private double cgstLiab;
        private double sgstLiab;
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

    @GetMapping("/filings")
    public List<ReturnFiling> getFilingsHistory(@RequestParam String gstin) {
        return returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(gstin);
    }
}
