package com.gst.portal.repositories;

import com.gst.portal.models.ImsAuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImsAuditLogRepository extends MongoRepository<ImsAuditLog, String> {
    List<ImsAuditLog> findByBuyerGstinIgnoreCaseOrderByTimestampDesc(String buyerGstin);
    List<ImsAuditLog> findByInvoiceIdOrderByTimestampDesc(String invoiceId);
}
