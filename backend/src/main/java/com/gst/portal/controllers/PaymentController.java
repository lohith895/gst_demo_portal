package com.gst.portal.controllers;

import com.gst.portal.models.Challan;
import com.gst.portal.repositories.ChallanRepository;
import com.gst.portal.services.PaymentService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final ChallanRepository challanRepository;

    @PostMapping("/challan")
    public Challan createChallan(@RequestBody Challan request) {
        return paymentService.createChallan(request);
    }

    @GetMapping("/challans/{gstin}")
    public List<Challan> getChallansByGstin(@PathVariable String gstin) {
        return challanRepository.findByGstinIgnoreCaseOrderByCreatedDateDesc(gstin);
    }

    @GetMapping("/challan/{cpin}")
    public ResponseEntity<Challan> getChallanByCpin(@PathVariable String cpin) {
        return challanRepository.findByCpin(cpin)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Data
    public static class PayRequest {
        private String cpin;
        private String bankName;
        private String paymentMode;
    }

    @PostMapping("/pay")
    public ResponseEntity<?> payChallan(@RequestBody PayRequest request) {
        try {
            Challan paid = paymentService.payChallan(request.getCpin(), request.getBankName(), request.getPaymentMode());
            return ResponseEntity.ok(paid);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
