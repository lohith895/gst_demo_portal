package com.gst.portal.repositories;

import com.gst.portal.models.ImsAuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ImsAuditLogRepository extends MongoRepository<ImsAuditLog, String> {
    List<ImsAuditLog> findByBuyerGstinIgnoreCaseOrderByTimestampDesc(String buyerGstin);
    List<ImsAuditLog> findByInvoiceIdOrderByTimestampDesc(String invoiceId);
}
