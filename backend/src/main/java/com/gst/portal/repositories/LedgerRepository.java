package com.gst.portal.repositories;

import com.gst.portal.models.Ledger;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LedgerRepository extends MongoRepository<Ledger, String> {
    Optional<Ledger> findByGstinIgnoreCase(String gstin);
}
