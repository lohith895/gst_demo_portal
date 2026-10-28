package com.gst.portal.repositories;

import com.gst.portal.models.PaymentTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends MongoRepository<PaymentTransaction, String> {
    Optional<PaymentTransaction> findByTransactionId(String transactionId);
    Optional<PaymentTransaction> findByIdempotencyKey(String idempotencyKey);
    List<PaymentTransaction> findByCpinOrderByCreatedAtDesc(String cpin);
    List<PaymentTransaction> findByGstinOrderByCreatedAtDesc(String gstin);
    Optional<PaymentTransaction> findFirstByCpinAndStatus(String cpin, String status);
}
