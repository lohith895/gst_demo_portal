package com.gst.portal.repositories;

import com.gst.portal.models.HsnSummary;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HsnSummaryRepository extends MongoRepository<HsnSummary, String> {
    List<HsnSummary> findBySupplierGstinIgnoreCaseAndReturnPeriodAndHsnType(String gstin, String period, String hsnType);
    List<HsnSummary> findBySupplierGstinIgnoreCaseAndReturnPeriod(String gstin, String period);
    List<HsnSummary> findBySupplierGstinIgnoreCaseAndHsnType(String gstin, String hsnType);
    List<HsnSummary> findBySupplierGstinIgnoreCase(String gstin);
}
