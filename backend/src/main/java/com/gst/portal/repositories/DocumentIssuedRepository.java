package com.gst.portal.repositories;

import com.gst.portal.models.DocumentIssued;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DocumentIssuedRepository extends MongoRepository<DocumentIssued, String> {
    List<DocumentIssued> findBySupplierGstinAndReturnPeriod(String supplierGstin, String returnPeriod);
    List<DocumentIssued> findBySupplierGstinAndReturnPeriodAndCategoryId(String supplierGstin, String returnPeriod, Integer categoryId);
    void deleteBySupplierGstinAndReturnPeriod(String supplierGstin, String returnPeriod);
}
