package com.gst.portal.repositories;

import com.gst.portal.models.PaymentAuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PaymentAuditLogRepository extends MongoRepository<PaymentAuditLog, String> {
    List<PaymentAuditLog> findByCpinOrderByTimestampDesc(String cpin);
    List<PaymentAuditLog> findByTransactionIdOrderByTimestampDesc(String transactionId);
}
