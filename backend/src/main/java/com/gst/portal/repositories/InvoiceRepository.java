package com.gst.portal.repositories;

import com.gst.portal.models.Invoice;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends MongoRepository<Invoice, String> {
    List<Invoice> findBySupplierGstinIgnoreCase(String supplierGstin);
    List<Invoice> findByReceiverGstinIgnoreCase(String receiverGstin);
    List<Invoice> findBySupplierGstinIgnoreCaseAndReturnPeriod(String supplierGstin, String returnPeriod);
    List<Invoice> findByReceiverGstinIgnoreCaseAndReturnPeriod(String receiverGstin, String returnPeriod);
}
