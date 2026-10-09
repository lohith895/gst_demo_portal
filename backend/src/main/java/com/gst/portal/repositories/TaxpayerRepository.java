package com.gst.portal.repositories;

import com.gst.portal.models.Taxpayer;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxpayerRepository extends MongoRepository<Taxpayer, String> {
    Optional<Taxpayer> findByGstinIgnoreCase(String gstin);
    List<Taxpayer> findByPanIgnoreCase(String pan);
    List<Taxpayer> findByTaxpayerTypeIgnoreCase(String type);
}
