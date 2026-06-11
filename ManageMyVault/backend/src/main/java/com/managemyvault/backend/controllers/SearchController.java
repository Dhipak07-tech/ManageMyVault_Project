package com.managemyvault.backend.controllers;

import com.managemyvault.backend.dto.GlobalSearchResultDto;
import com.managemyvault.backend.services.SearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {

    @Autowired
    private SearchService searchService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> globalSearch(@RequestParam String q) {
        List<GlobalSearchResultDto> results = searchService.globalSearch(q);
        Map<String, Object> response = new HashMap<>();
        response.put("data", results);
        return ResponseEntity.ok(response);
    }
}
