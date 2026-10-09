package com.gst.portal.controllers;

import com.gst.portal.models.Ledger;
import com.gst.portal.repositories.LedgerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@SuppressWarnings("null")
@RestController
@RequestMapping("/api/ledgers")
@RequiredArgsConstructor
public class LedgerController {

    private final LedgerRepository ledgerRepository;

    @GetMapping("/{gstin}")
    public ResponseEntity<Ledger> getLedgersByGstin(@PathVariable String gstin) {
        return ledgerRepository.findByGstinIgnoreCase(gstin)
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    // Create default initialized zero ledgers if not found
                    Ledger newLedger = Ledger.builder()
                            .gstin(gstin.toUpperCase())
                            .cashLedger(new Ledger.CashLedger(new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown()))
                            .creditLedger(new Ledger.CreditLedger(0.0, 0.0, 0.0, 0.0))
                            .liabilityRegister(new Ledger.LiabilityRegister(0.0, 0.0, 0.0, 0.0))
                            .updatedAt(LocalDateTime.now())
                            .build();
                    return ResponseEntity.ok(ledgerRepository.save(newLedger));
                });
    }

    @PutMapping("/{gstin}")
    public Ledger updateLedger(@PathVariable String gstin, @RequestBody Ledger updatedLedger) {
        updatedLedger.setGstin(gstin.toUpperCase());
        updatedLedger.setUpdatedAt(LocalDateTime.now());
        return ledgerRepository.save(updatedLedger);
    }
}
