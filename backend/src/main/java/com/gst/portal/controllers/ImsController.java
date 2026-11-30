package com.gst.portal.controllers;

import com.gst.portal.models.ImsAuditLog;
import com.gst.portal.models.Invoice;
import com.gst.portal.services.ImsService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ims")
@RequiredArgsConstructor
public class ImsController {

    private final ImsService imsService;

    /**
     * STEP 7 & 8: Retrieve inward invoices strictly scoped to the authenticated
     * buyer GSTIN.
     */
    @GetMapping("/invoices")
    public List<Invoice> getImsInvoices(
            @RequestParam String buyerGstin,
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status) {
        return imsService.getImsInvoices(buyerGstin, period, type, status);
    }

    /**
     * IDOR Protected Direct Object Access:
     * Only returns the invoice if its recipient GSTIN matches buyerGstin.
     */
    @GetMapping("/invoices/{id}")
    public Invoice getImsInvoice(
            @PathVariable String id,
            @RequestParam String buyerGstin) {
        return imsService.getImsInvoiceById(buyerGstin, id);
    }

    @Data
    public static class ImsActionRequest {
        private String buyerGstin;
        private String invoiceId;
        private String action; // ACCEPT, REJECT, PENDING, RESET
        private String remarks;
    }

    /**
     * STEP 9: Record buyer's IMS action with strict recipient authorization check.
     */
    @PostMapping("/action")
    public Invoice performAction(
            @RequestBody ImsActionRequest request,
            HttpServletRequest servletRequest) {
        String clientIp = servletRequest.getRemoteAddr();
        return imsService.performImsAction(
                request.getBuyerGstin(),
                request.getInvoiceId(),
                request.getAction(),
                request.getRemarks(),
                clientIp);
    }

    @Data
    public static class ImsBulkActionRequest {
        private String buyerGstin;
        private List<String> invoiceIds;
        private String action; // ACCEPT, REJECT, PENDING, RESET
    }

    /**
     * Bulk IMS actions (Accept / Reject / Pending / Reset) on selected records.
     */
    @PostMapping("/bulk-action")
    public List<Invoice> performBulkAction(
            @RequestBody ImsBulkActionRequest request,
            HttpServletRequest servletRequest) {
        String clientIp = servletRequest.getRemoteAddr();
        return imsService.performBulkImsAction(
                request.getBuyerGstin(),
                request.getInvoiceIds(),
                request.getAction(),
                clientIp);
    }

    /**
     * Summary of IMS actions for the buyer.
     */
    @GetMapping("/summary")
    public ImsService.ImsSummary getSummary(
            @RequestParam String buyerGstin,
            @RequestParam(required = false) String period) {
        return imsService.getImsSummary(buyerGstin, period);
    }

    /**
     * STEP 10 & 11: Downstream GSTR-2B ITC Computation & Reconciliation based on
     * IMS decisions.
     */
    @GetMapping("/gstr2b-reconciliation")
    public ImsService.Gstr2bReconciliationSummary getGstr2bReconciliation(
            @RequestParam String buyerGstin,
            @RequestParam(required = false) String period) {
        return imsService.computeGstr2bFromIms(buyerGstin, period);
    }

    /**
     * STEP 7 (Acceptance Test 7): Auditability log retrieval.
     */
    @GetMapping("/audit-logs")
    public List<ImsAuditLog> getAuditLogs(@RequestParam String buyerGstin) {
        return imsService.getAuditLogs(buyerGstin);
    }

    /**
     * Mark all accepted and rejected IMS records as filed/consumed upon GSTR-3B payment completion.
     */
    @PostMapping("/complete-3b-filing")
    public java.util.Map<String, Object> complete3bFiling(
            @RequestParam String buyerGstin,
            @RequestParam(required = false) String period) {
        imsService.complete3bFiling(buyerGstin, period);
        return java.util.Map.of(
                "success", true,
                "message", "GSTR-3B payment completed. Accepted and rejected IMS records finalized."
        );
    }
}
