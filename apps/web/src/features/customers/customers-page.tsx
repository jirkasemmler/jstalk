'use client';

import { MAX_SEARCH_LENGTH } from '@jstalk/contract';
import {
  Alert,
  Button,
  CustomerTable,
  EmptyState,
  Field,
  Input,
  PageHeader,
  PageShell,
} from '@jstalk/ui';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCustomers } from './use-customers';

const TYPING_PAUSE = 250;

/**
 * The search field's text. The URL (`?search=`) is what gets searched, so Back returns to the
 * same results; the text reaches the URL after a short pause in typing.
 */
function useSearchText() {
  const search = useSearchParams().get('search') ?? '';
  const [text, setText] = useState(search);
  const written = useRef(search);

  // The URL changed by itself, for example through the header link: the field follows.
  useEffect(() => {
    if (search === written.current) return;
    written.current = search;
    setText(search);
  }, [search]);

  useEffect(() => {
    if (text === written.current) return;
    const timer = setTimeout(() => {
      written.current = text;
      const query = text ? `?${new URLSearchParams({ search: text })}` : '';
      window.history.replaceState(null, '', `/customers${query}`);
    }, TYPING_PAUSE);
    return () => clearTimeout(timer);
  }, [text]);

  return { search, text, setText };
}

export function CustomersPage() {
  const { search, text, setText } = useSearchText();
  const result = useCustomers(search.trim());

  return (
    <PageShell>
      <PageHeader title="Customers" />
      <Field label="Search" hint="Name or part of a number" className="max-w-100">
        <Input
          type="search"
          value={text}
          maxLength={MAX_SEARCH_LENGTH}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      {result.error ? (
        <Alert
          action={
            <Button variant="secondary" size="sm" onClick={result.retry}>
              Try again
            </Button>
          }
        >
          {result.error}
        </Alert>
      ) : result.customers?.length === 0 ? (
        <EmptyState
          card
          title={result.search ? `No customer matches “${result.search}”.` : 'No customers yet.'}
        />
      ) : (
        <CustomerTable
          label="Customers"
          customers={result.customers ?? []}
          loading={result.customers === null}
          hrefFor={(customer) => `/customers/${customer.id}`}
        />
      )}
    </PageShell>
  );
}
