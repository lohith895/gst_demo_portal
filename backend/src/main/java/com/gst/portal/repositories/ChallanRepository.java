package com.gst.portal.repositories;

import com.gst.portal.models.Challan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ChallanRepository extends MongoRepository<Challan, String> {
    Optional<Challan> findByCpin(String cpin);
    Optional<Challan> findByCin(String cin);
    List<Challan> findByGstinIgnoreCaseOrderByCreatedDateDesc(String gstin);
}
