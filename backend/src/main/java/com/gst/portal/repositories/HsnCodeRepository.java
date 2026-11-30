package com.gst.portal.repositories;

import com.gst.portal.models.HsnCode;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface HsnCodeRepository extends MongoRepository<HsnCode, String> {
    List<HsnCode> findTop50ByCodeStartingWith(String prefix);
    List<HsnCode> findTop50ByCodeStartingWithAndType(String prefix, String type);
    List<HsnCode> findTop50ByDescriptionContainingIgnoreCase(String keyword);
    List<HsnCode> findTop50ByDescriptionContainingIgnoreCaseAndType(String keyword, String type);
    List<HsnCode> findTop50ByType(String type);

    @Query("{ 'type': ?1, $or: [ { 'code': { $regex: ?0, $options: 'i' } }, { 'description': { $regex: ?0, $options: 'i' } } ] }")
    List<HsnCode> searchByKeywordAndType(String regex, String type, Pageable pageable);

    @Query("{ $or: [ { 'code': { $regex: ?0, $options: 'i' } }, { 'description': { $regex: ?0, $options: 'i' } } ] }")
    List<HsnCode> searchByKeyword(String regex, Pageable pageable);
}

