"use client";
import { ArrowLeft, Search, Package, DollarSign } from "lucide-react";
import Link from "next/link";
import styled from "styled-components";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { theme } from "@/lib/theme";
import React, { useState, useCallback } from "react";
import axios from "axios";

interface SearchResult {
  product_id: number;
  product_name_ar: string;
  product_name_en: string;
  total_amount: number;
  max_sell_price: number;
}

interface SearchResponse {
  success: boolean;
  data: SearchResult[];
}

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.get<SearchResponse>(`/inventory/search/${encodeURIComponent(query)}`);
      if (response.data.success) {
        setSearchResults(response.data.data);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const query = e.currentTarget.value;
    setSearchQuery(query);
    handleSearch(query);
  };

  return (
    <PageContainer>
      <Content>
        <Header>
          <Link href="/">
            <BackButton variant="ghost" size="sm" data-testid="button-back-dashboard">
              <ArrowLeft />
              Back to Dashboard
            </BackButton>
          </Link>
          <h1>Inventory Search</h1>
          <p>Search for medicines and products</p>
        </Header>

        <SearchContainer>
          <SearchWrapper>
            <SearchInput
              type="text"
              placeholder="Search for medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyUp={handleKeyUp}
              data-testid="search-input"
            />
            <SearchIcon>
              <Search />
            </SearchIcon>
          </SearchWrapper>
        </SearchContainer>

        {isLoading && (
          <LoadingState>
            <p>Searching...</p>
          </LoadingState>
        )}

        {!isLoading && searchResults.length > 0 && (
          <ResultsContainer>
            <ResultsGrid>
              {searchResults.map((item) => (
                <ProductCard
                  key={item.product_id}
                  data-testid={`card-product-${item.product_id}`}
                >
                  <CardHeader>
                    <ProductHeader>
                      <CardTitle style={{ fontSize: '1rem' }}>
                        {item.product_name_en}
                      </CardTitle>
                    </ProductHeader>
                    <ProductNameAr>
                      {item.product_name_ar}
                    </ProductNameAr>
                  </CardHeader>
                  <CardContent>
                    <ProductDetails>
                      <DetailRow>
                        <span className="label">Product ID</span>
                        <span className="value" data-testid={`text-id-${item.product_id}`}>
                          #{item.product_id}
                        </span>
                      </DetailRow>
                      <DetailRow>
                        <span className="label">Stock</span>
                        <span className="value" data-testid={`text-stock-${item.product_id}`}>
                          {item.total_amount} units
                        </span>
                      </DetailRow>
                      <DetailRow>
                        <span className="label">Max Price</span>
                        <span className="value" data-testid={`text-price-${item.product_id}`}>
                          <DollarSign />
                          {item.max_sell_price}
                        </span>
                      </DetailRow>
                    </ProductDetails>
                  </CardContent>
                </ProductCard>
              ))}
            </ResultsGrid>
          </ResultsContainer>
        )}

        {!isLoading && searchQuery && searchResults.length === 0 && (
          <EmptyState>
            <Package />
            <h3>No results found</h3>
            <p>Try searching with different keywords</p>
          </EmptyState>
        )}

        {!searchQuery && (
          <EmptyState>
            <Search />
            <h3>Search Inventory</h3>
            <p>Enter a search term to find medicines and products</p>
          </EmptyState>
        )}
      </Content>
    </PageContainer>
  );
}

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: ${theme.colors.background};
  padding: 1.5rem;
`;

const Content = styled.div`
  max-width: 80rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Header = styled.div`
  h1 {
    font-size: 1.875rem;
    font-weight: 700;
    color: ${theme.colors.foreground};
  }

  p {
    color: ${theme.colors.mutedForeground};
    margin-top: 0.25rem;
  }
`;

const BackButton = styled(Button)`
  margin-bottom: 0.75rem;

  svg {
    margin-right: 0.5rem;
  }
`;

const SearchContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 2rem 1rem;
  width: 100%;
`;

const SearchWrapper = styled.div`
  position: relative;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const SearchIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background-color: ${theme.colors.primary};
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

  &:hover {
    background-color: ${theme.colors.primary}dd;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }

  svg {
    height: 1.5rem;
    width: 1.5rem;
  }
`;

const SearchInput = styled(Input)`
  flex: 1;
  padding-left: 2rem;
  padding-right: 2rem;
  height: 4.5rem;
  font-size: 1.25rem;
  border-radius: 2rem;
  border: 3px solid ${theme.colors.border};
  background-color: ${theme.colors.card};
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  text-align: left;

  &:focus {
    border-color: ${theme.colors.primary};
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15), 0 0 0 4px ${theme.colors.primary}20;
    transform: translateY(-2px);
  }

  &:hover {
    border-color: ${theme.colors.primary}80;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
  }

  &::placeholder {
    color: ${theme.colors.mutedForeground};
    font-weight: 400;
  }
`;

const LoadingState = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;

  p {
    color: ${theme.colors.mutedForeground};
    font-size: 1rem;
  }
`;

const ResultsContainer = styled.div`
  margin-top: 1rem;
`;

const ResultsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1rem;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const ProductCard = styled(Card)`
  border-color: ${theme.colors.cardBorder};
  transition: all 0.2s;

  &:hover {
    filter: brightness(0.97);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const ProductHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0.5rem;
`;

const ProductNameAr = styled.p`
  font-size: 0.875rem;
  color: ${theme.colors.mutedForeground};
  direction: rtl;
  text-align: right;
  margin: 0;
`;

const ProductDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const DetailRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  .label {
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};
  }

  .value {
    font-weight: 600;
    color: ${theme.colors.foreground};
    display: flex;
    align-items: center;
    gap: 0.25rem;

    svg {
      height: 1rem;
      width: 1rem;
    }
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 4rem 2rem;

  svg {
    height: 4rem;
    width: 4rem;
    color: ${theme.colors.mutedForeground};
    margin-bottom: 1rem;
  }

  h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 0.875rem;
    color: ${theme.colors.mutedForeground};
  }
`;