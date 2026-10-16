package com.gst.portal.repositories;

import com.gst.portal.models.NilRatedSummary;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NilRatedSummaryRepository extends MongoRepository<NilRatedSummary, String> {
    Optional<NilRatedSummary> findBySupplierGstinIgnoreCaseAndReturnPeriod(String supplierGstin, String returnPeriod);
    List<NilRatedSummary> findBySupplierGstinIgnoreCase(String supplierGstin);
    void deleteBySupplierGstinIgnoreCaseAndReturnPeriod(String supplierGstin, String returnPeriod);
}
