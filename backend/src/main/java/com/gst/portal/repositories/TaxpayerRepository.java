package com.gst.portal.repositories;

import com.gst.portal.models.Taxpayer;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TaxpayerRepository extends MongoRepository<Taxpayer, String> {
    Optional<Taxpayer> findByGstinIgnoreCase(String gstin);
    Optional<Taxpayer> findByTrnIgnoreCase(String trn);
    List<Taxpayer> findByPanIgnoreCase(String pan);
    List<Taxpayer> findByTaxpayerTypeIgnoreCase(String type);
}
