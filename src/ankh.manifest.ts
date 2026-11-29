export default {
  activeThemeId: 'acquisition',
  activeThemeMode: 'light',
  dataBindings: {
    'acquisition-data-table': {
      componentId: 'acquisition-data-table',
      componentType: 'DataTable',
      events: {
        rowActivate: [
          {
            target: {
              capability: 'navigator.navigate',
              input: {
                route: {
                  capability: 'dataTable.rowActivate',
                  path: 'payload.rowId',
                },
              },
            },
          },
        ],
        selectionChange: [
          {
            target: {
              capability: 'state.set',
              input: {
                path: {
                  kind: 'literal',
                  value: 'acquisition.selectedCompanyRoutes',
                },
                value: {
                  capability: 'dataTable.selectionChange',
                  path: 'payload.selectedRowIds',
                },
              },
            },
          },
        ],
      },
      props: {
        selectedRowIds: {
          value: {
            fallback: {
              kind: 'literal',
              value: ['/companies/wetzikon-technik'],
            },
            kind: 'fallback',
            value: {
              capability: 'state.acquisition',
              path: 'selectedCompanyRoutes',
            },
          },
        },
      },
    },
    'company-back-alpenblick-digital': {
      componentId: 'company-back-alpenblick-digital',
      componentType: 'Button',
      events: {
        press: [
          {
            target: {
              capability: 'navigator.navigate',
              input: {
                route: {
                  kind: 'literal',
                  value: '/',
                },
              },
            },
          },
        ],
      },
    },
    'company-back-seeblick-architektur': {
      componentId: 'company-back-seeblick-architektur',
      componentType: 'Button',
      events: {
        press: [
          {
            target: {
              capability: 'navigator.navigate',
              input: {
                route: {
                  kind: 'literal',
                  value: '/',
                },
              },
            },
          },
        ],
      },
    },
    'company-back-wetzikon-technik': {
      componentId: 'company-back-wetzikon-technik',
      componentType: 'Button',
      events: {
        press: [
          {
            target: {
              capability: 'navigator.navigate',
              input: {
                route: {
                  kind: 'literal',
                  value: '/',
                },
              },
            },
          },
        ],
      },
    },
    'company-search': {
      componentId: 'company-search',
      componentType: 'SearchInput',
      events: {
        clear: [
          {
            target: {
              capability: 'state.set',
              input: {
                path: {
                  kind: 'literal',
                  value: 'acquisition.searchQuery',
                },
                value: {
                  kind: 'literal',
                  value: '',
                },
              },
            },
          },
        ],
        submit: [
          {
            target: {
              capability: 'api.zefix.company.search',
              input: {
                body: {
                  fields: {
                    name: {
                      capability: 'state.acquisition',
                      path: 'searchQuery',
                    },
                  },
                  kind: 'object',
                },
              },
              result: 'acquisition.zefix.search',
            },
            when: {
              operator: 'neq',
              source: {
                fallback: {
                  kind: 'literal',
                  value: '',
                },
                kind: 'fallback',
                value: {
                  capability: 'state.acquisition',
                  path: 'searchQuery',
                },
              },
              value: {
                kind: 'literal',
                value: '',
              },
            },
          },
        ],
        valueChange: [
          {
            target: {
              capability: 'state.set',
              input: {
                path: {
                  kind: 'literal',
                  value: 'acquisition.searchQuery',
                },
                value: {
                  capability: 'searchInput.valueChange',
                  path: 'payload.value',
                },
              },
            },
          },
        ],
      },
      props: {
        value: {
          value: {
            fallback: {
              kind: 'literal',
              value: '',
            },
            kind: 'fallback',
            value: {
              capability: 'state.acquisition',
              path: 'searchQuery',
            },
          },
        },
      },
    },
    'zefix-search-results': {
      componentId: 'zefix-search-results',
      componentType: 'DataTable',
      events: {
        rowActivate: [
          {
            target: {
              capability: 'state.set',
              input: {
                path: {
                  kind: 'literal',
                  value: 'acquisition.activeZefixCompanyUid',
                },
                value: {
                  capability: 'dataTable.rowActivate',
                  path: 'payload.rowId',
                },
              },
            },
          },
        ],
        selectionChange: [
          {
            target: {
              capability: 'state.set',
              input: {
                path: {
                  kind: 'literal',
                  value: 'acquisition.selectedZefixCompanyUids',
                },
                value: {
                  capability: 'dataTable.selectionChange',
                  path: 'payload.selectedRowIds',
                },
              },
            },
          },
        ],
      },
      props: {
        rows: {
          value: {
            fallback: {
              kind: 'literal',
              value: [],
            },
            kind: 'fallback',
            value: {
              capability: 'api.zefix.company.search',
              result: 'acquisition.zefix.search',
            },
          },
        },
        selectedRowIds: {
          value: {
            fallback: {
              kind: 'literal',
              value: [],
            },
            kind: 'fallback',
            value: {
              capability: 'state.acquisition',
              path: 'selectedZefixCompanyUids',
            },
          },
        },
      },
    },
  },
  infra: {
    apis: {
      zefix: {
        baseUrl: 'https://www.zefix.admin.ch/ZefixPublicREST',
        credential: {
          id: 'zefix-credentials',
          kind: 'basic',
        },
        endpoints: {
          'company-search': {
            id: 'company-search',
            kind: 'http',
            operations: {
              'company.search': {
                endpointId: 'company-search',
                id: 'company.search',
                intent: 'read',
                method: 'POST',
                name: 'Search companies',
                path: '/api/v1/company/search',
                protocol: 'http',
                request: {
                  contentType: 'application/json',
                  parameters: [
                    {
                      location: 'body',
                      name: 'name',
                      required: true,
                      schema: {
                        type: 'string',
                      },
                    },
                    {
                      location: 'body',
                      name: 'legalFormId',
                      schema: {
                        type: 'integer',
                      },
                    },
                    {
                      location: 'body',
                      name: 'legalFormUid',
                      schema: {
                        type: 'string',
                      },
                    },
                    {
                      location: 'body',
                      name: 'registryOfCommerceId',
                      schema: {
                        type: 'integer',
                      },
                    },
                    {
                      location: 'body',
                      name: 'legalSeatId',
                      schema: {
                        type: 'integer',
                      },
                    },
                    {
                      location: 'body',
                      name: 'canton',
                      schema: {
                        type: 'string',
                      },
                    },
                    {
                      location: 'body',
                      name: 'activeOnly',
                      schema: {
                        type: 'boolean',
                      },
                    },
                  ],
                },
              },
            },
            path: '/api/v1/company/search',
          },
          'company-uid': {
            id: 'company-uid',
            kind: 'http',
            operations: {
              'company.get-by-uid': {
                endpointId: 'company-uid',
                id: 'company.get-by-uid',
                intent: 'read',
                method: 'GET',
                name: 'Get company by UID',
                path: '/api/v1/company/uid/{id}',
                protocol: 'http',
                request: {
                  parameters: [
                    {
                      location: 'path',
                      name: 'id',
                      required: true,
                      schema: {
                        type: 'string',
                      },
                    },
                  ],
                },
              },
            },
            path: '/api/v1/company/uid/{id}',
          },
        },
        id: 'zefix',
        name: 'Zefix PublicREST',
        origin: 'external',
        protocol: 'rest',
      },
    },
    environments: {
      local: {
        auth: {
          flow: {
            forgotPasswordRoute: 'forgot-password',
            postSignInRoute: '/',
            signInRoute: 'sign-in',
            signOutRoute: 'sign-out',
            signUpRoute: 'sign-up',
            unauthorizedRoute: 'sign-in',
          },
          profile: {
            fields: ['email', 'firstName', 'lastName'],
          },
          provider: 'supabase',
          scope: 'global',
          signIn: {
            identifiers: ['email'],
          },
          signUp: {
            optionalFields: ['firstName', 'lastName'],
            requiredFields: ['email', 'password'],
            signUpPolicy: 'autoSignIn',
          },
        },
        database: {
          provider: 'supabase',
          tier: 'dev',
        },
        deployment: {
          compute: {
            provider: 'local',
          },
          runtime: {
            provider: 'minikube',
          },
        },
        secretStore: {
          provider: 'supabase-vault',
        },
      },
    },
    modules: {},
  },
  media: {
    assets: {
      'acquisition-target': {
        contentType: 'image/svg+xml',
        id: 'acquisition-target',
        kind: 'image',
        name: 'Acquisition target mark',
        source: {
          kind: 'bundled',
          path: 'assets/images/svg/acquisition-target.svg',
        },
      },
    },
  },
  metadata: {
    category: 'business_productivity',
    name: 'Acquisition',
    slug: 'acquisition',
    themeId: 'acquisition',
    version: '1.0.0',
  },
  navigator: {
    implementation: 'native',
    initialRouteName: 'acquisition',
    options: {
      headerShown: false,
    },
    routes: [
      {
        label: 'Companies',
        name: 'acquisition',
        path: '/',
        screenId: 'acquisition',
      },
      {
        label: 'Wetzikon Technik AG',
        name: 'company-detail-wetzikon-technik',
        path: '/companies/wetzikon-technik',
        screenId: 'company-detail-wetzikon-technik',
      },
      {
        label: 'Alpenblick Digital GmbH',
        name: 'company-detail-alpenblick-digital',
        path: '/companies/alpenblick-digital',
        screenId: 'company-detail-alpenblick-digital',
      },
      {
        label: 'Seeblick Architektur AG',
        name: 'company-detail-seeblick-architektur',
        path: '/companies/seeblick-architektur',
        screenId: 'company-detail-seeblick-architektur',
      },
    ],
    type: 'stack',
  },
  screens: {
    acquisition: {
      description: 'Local demo company discovery without live Zefix or CRM access.',
      id: 'acquisition',
      name: 'Acquisition list',
      root: {
        children: [
          {
            children: [
              {
                children: [
                  {
                    id: 'acquisition-mark',
                    props: {
                      accessibilityLabel: 'Acquisition',
                      source: {
                        mediaId: 'acquisition-target',
                      },
                    },
                    type: 'Icon',
                  },
                  {
                    id: 'acquisition-title',
                    props: {
                      level: 1,
                      size: 'h1',
                      text: 'Acquisition',
                    },
                    type: 'Heading',
                  },
                  {
                    id: 'acquisition-lead',
                    props: {
                      text: 'Find companies, manage your acquisition list, and record call results.',
                      variant: 'lead',
                    },
                    type: 'Text',
                  },
                  {
                    id: 'company-search',
                    props: {
                      clearable: true,
                      placeholder: 'Search company (e.g. name, UID)',
                      value: '',
                    },
                    type: 'SearchInput',
                  },
                  {
                    children: [
                      {
                        id: 'filter-canton',
                        props: {
                          label: 'Canton',
                          options: [],
                          placeholder: 'All cantons',
                        },
                        type: 'Select',
                      },
                      {
                        id: 'filter-legal-form',
                        props: {
                          label: 'Legal form',
                          options: [],
                          placeholder: 'All legal forms',
                        },
                        type: 'Select',
                      },
                      {
                        id: 'filter-status',
                        props: {
                          label: 'Status',
                          options: [],
                          placeholder: 'All statuses',
                        },
                        type: 'Select',
                      },
                    ],
                    id: 'company-filters',
                    props: {
                      accessibilityLabel: 'Company filters',
                      direction: 'row',
                      gap: 's',
                      wrap: true,
                    },
                    type: 'View',
                  },
                  {
                    id: 'acquisition-list-heading',
                    props: {
                      level: 2,
                      size: 'h2',
                      text: 'Demo companies',
                    },
                    type: 'Heading',
                  },
                  {
                    id: 'acquisition-data-table',
                    props: {
                      columns: [
                        {
                          cell: {
                            align: 'center',
                            children: [
                              {
                                alt: 'name',
                                kind: 'image',
                                source: 'logo',
                              },
                              {
                                children: [
                                  {
                                    kind: 'text',
                                    value: 'name',
                                    weight: 'bold',
                                  },
                                  {
                                    href: 'websiteUrl',
                                    kind: 'link',
                                    label: 'website',
                                    variant: 'caption',
                                  },
                                ],
                                direction: 'column',
                                gap: 'xxs',
                                kind: 'stack',
                              },
                            ],
                            direction: 'row',
                            gap: 's',
                            kind: 'stack',
                          },
                          header: 'Company',
                          id: 'company',
                          minWidth: 240,
                        },
                        {
                          accessor: 'location',
                          header: 'Location',
                          id: 'location',
                          minWidth: 140,
                        },
                        {
                          accessor: 'status',
                          header: 'Status',
                          id: 'status',
                          minWidth: 100,
                        },
                      ],
                      density: 'compact',
                      rowKey: 'route',
                      rows: [
                        {
                          id: 'wetzikon-technik',
                          legalForm: 'AG',
                          location: 'Wetzikon (ZH)',
                          logo: 'data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"%3E%3Crect width=\"64\" height=\"64\" rx=\"12\" fill=\"%237C3AED\"/%3E%3Cpath d=\"M18 44V24l14-8 14 8v20H18Zm8-4h4v-8h4v8h4V24l-6-3-6 3v16Z\" fill=\"white\"/%3E%3C/svg%3E',
                          name: 'Wetzikon Technik AG',
                          route: '/companies/wetzikon-technik',
                          status: 'Prospect',
                          uid: 'CHE-412.987.654',
                          website: 'wetzikon-technik.ch',
                          websiteUrl: 'https://wetzikon-technik.ch',
                        },
                        {
                          id: 'alpenblick-digital',
                          legalForm: 'GmbH',
                          location: 'Zürich (ZH)',
                          logo: 'data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"%3E%3Crect width=\"64\" height=\"64\" rx=\"12\" fill=\"%237C3AED\"/%3E%3Cpath d=\"M18 44V24l14-8 14 8v20H18Zm8-4h4v-8h4v8h4V24l-6-3-6 3v16Z\" fill=\"white\"/%3E%3C/svg%3E',
                          name: 'Alpenblick Digital GmbH',
                          route: '/companies/alpenblick-digital',
                          status: 'Prospect',
                          uid: 'CHE-208.041.118',
                          website: 'alpenblick-digital.ch',
                          websiteUrl: 'https://alpenblick-digital.ch',
                        },
                        {
                          id: 'seeblick-architektur',
                          legalForm: 'AG',
                          location: 'Rapperswil (SG)',
                          logo: 'data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"%3E%3Crect width=\"64\" height=\"64\" rx=\"12\" fill=\"%237C3AED\"/%3E%3Cpath d=\"M18 44V24l14-8 14 8v20H18Zm8-4h4v-8h4v8h4V24l-6-3-6 3v16Z\" fill=\"white\"/%3E%3C/svg%3E',
                          name: 'Seeblick Architektur AG',
                          route: '/companies/seeblick-architektur',
                          status: 'New',
                          uid: 'CHE-355.109.712',
                          website: 'seeblick-architektur.ch',
                          websiteUrl: 'https://seeblick-architektur.ch',
                        },
                      ],
                    },
                    type: 'DataTable',
                  },
                  {
                    id: 'zefix-search-results-heading',
                    props: {
                      level: 2,
                      size: 'h2',
                      text: 'Zefix search results',
                    },
                    type: 'Heading',
                  },
                  {
                    id: 'zefix-search-results',
                    props: {
                      columns: [
                        {
                          cell: {
                            kind: 'text',
                            value: 'name',
                            weight: 'bold',
                          },
                          header: 'Company',
                          id: 'name',
                          minWidth: 240,
                        },
                        {
                          accessor: 'uid',
                          header: 'UID',
                          id: 'uid',
                          minWidth: 160,
                        },
                        {
                          accessor: 'legalSeat',
                          header: 'Legal seat',
                          id: 'legalSeat',
                          minWidth: 160,
                        },
                        {
                          accessor: 'status',
                          header: 'Status',
                          id: 'status',
                          minWidth: 100,
                        },
                      ],
                      density: 'compact',
                      rowKey: 'uid',
                      rows: [],
                    },
                    type: 'DataTable',
                  },
                ],
                id: 'acquisition-master-pane',
                props: {
                  accessibilityLabel: 'Company list',
                  flex: 1,
                  p: 'm',
                },
                type: 'View',
              },
              {
                children: [
                  {
                    id: 'company-mark-wetzikon-technik',
                    props: {
                      alt: 'Generic Acquisition company mark',
                      height: 64,
                      radius: 'm',
                      source: {
                        mediaId: 'acquisition-target',
                      },
                      width: 64,
                    },
                    type: 'Image',
                  },
                  {
                    id: 'company-title-wetzikon-technik',
                    props: {
                      level: 1,
                      size: 'h1',
                      text: 'Wetzikon Technik AG',
                    },
                    type: 'Heading',
                  },
                  {
                    id: 'company-meta-wetzikon-technik',
                    props: {
                      text: 'UID CHE-412.987.654 · Wetzikon (ZH) · wetzikon-technik.ch',
                      variant: 'bodySmall',
                    },
                    type: 'Text',
                  },
                  {
                    id: 'company-status-wetzikon-technik',
                    props: {
                      color: 'primary',
                      label: 'Prospect',
                    },
                    type: 'Badge',
                  },
                  {
                    children: [
                      {
                        id: 'company-call-wetzikon-technik',
                        props: {
                          children: 'Call',
                          variant: 'solid',
                        },
                        type: 'Button',
                      },
                      {
                        id: 'company-email-wetzikon-technik',
                        props: {
                          children: 'Email',
                          variant: 'outline',
                        },
                        type: 'Button',
                      },
                      {
                        id: 'company-follow-up-wetzikon-technik',
                        props: {
                          children: 'Schedule follow-up',
                          variant: 'outline',
                        },
                        type: 'Button',
                      },
                    ],
                    id: 'company-actions-wetzikon-technik',
                    props: {
                      accessibilityLabel: 'Company actions',
                      direction: 'row',
                      gap: 's',
                      wrap: true,
                    },
                    type: 'View',
                  },
                  {
                    id: 'company-overview-wetzikon-technik',
                    props: {
                      level: 2,
                      size: 'h2',
                      text: 'Overview',
                    },
                    type: 'Heading',
                  },
                  {
                    children: [
                      {
                        id: 'company-name-field-wetzikon-technik',
                        props: {
                          text: 'Company name: Wetzikon Technik AG',
                          variant: 'body',
                        },
                        type: 'Text',
                      },
                      {
                        id: 'company-uid-field-wetzikon-technik',
                        props: {
                          text: 'UID: CHE-412.987.654',
                          variant: 'body',
                        },
                        type: 'Text',
                      },
                      {
                        id: 'company-location-field-wetzikon-technik',
                        props: {
                          text: 'Location: Wetzikon (ZH)',
                          variant: 'body',
                        },
                        type: 'Text',
                      },
                      {
                        id: 'company-website-field-wetzikon-technik',
                        props: {
                          text: 'Website: wetzikon-technik.ch',
                          variant: 'body',
                        },
                        type: 'Text',
                      },
                      {
                        id: 'company-status-field-wetzikon-technik',
                        props: {
                          text: 'Status: Prospect',
                          variant: 'body',
                        },
                        type: 'Text',
                      },
                    ],
                    id: 'company-basics-wetzikon-technik',
                    props: {
                      title: 'Company Basics',
                      tone: 'default',
                    },
                    type: 'Card',
                  },
                  {
                    children: [
                      {
                        id: 'contact-thomas-meier',
                        props: {
                          compact: true,
                          description: 't.meier@wetzikon-technik.ch · +41 44 972 31 20',
                          eyebrow: 'CEO',
                          title: 'Thomas Meier',
                          tone: 'subtle',
                        },
                        type: 'Card',
                      },
                      {
                        id: 'contact-sandra-keller',
                        props: {
                          compact: true,
                          description: 's.keller@wetzikon-technik.ch · +41 44 972 31 25',
                          eyebrow: 'Head of Sales',
                          title: 'Sandra Keller',
                          tone: 'subtle',
                        },
                        type: 'Card',
                      },
                    ],
                    id: 'company-contacts-wetzikon-technik',
                    props: {
                      description:
                        'Local demo contact records. They are not Zefix data and are not persisted.',
                      title: 'Contacts',
                    },
                    type: 'Card',
                  },
                  {
                    id: 'company-history-heading-wetzikon-technik',
                    props: {
                      level: 2,
                      size: 'h2',
                      text: 'History',
                    },
                    type: 'Heading',
                  },
                  {
                    id: 'company-history-wetzikon-technik',
                    props: {
                      compact: false,
                      items: [
                        {
                          description: 'Local demo event.',
                          id: 'added-to-acquisition',
                          marker: {
                            mediaId: 'acquisition-target',
                          },
                          markerAlt: 'Acquisition target marker',
                          meta: '15 Jan 2025, 09:14',
                          status: 'success',
                          title: 'Added to acquisition list',
                        },
                        {
                          description: 'Local demo event.',
                          id: 'first-call-attempt',
                          marker: {
                            mediaId: 'acquisition-target',
                          },
                          markerAlt: 'Acquisition target marker',
                          meta: '15 Jan 2025, 14:37',
                          status: 'warning',
                          title: 'First call attempt — Not reached',
                        },
                        {
                          description: 'Local demo follow-up. It is not persisted.',
                          id: 'follow-up-scheduled',
                          marker: {
                            mediaId: 'acquisition-target',
                          },
                          markerAlt: 'Acquisition target marker',
                          meta: '22 Jan 2025, 10:00',
                          status: 'primary',
                          title: 'Follow-up scheduled',
                        },
                        {
                          description: 'Interested in a product demo. Call again next week.',
                          id: 'note-added',
                          marker: {
                            mediaId: 'acquisition-target',
                          },
                          markerAlt: 'Acquisition target marker',
                          meta: '22 Jan 2025, 10:05',
                          status: 'info',
                          title: 'Note added',
                        },
                      ],
                    },
                    type: 'Timeline',
                  },
                  {
                    children: [
                      {
                        id: 'company-follow-up-date-wetzikon-technik',
                        props: {
                          label: 'Current action',
                          required: false,
                          value: '2025-01-22',
                        },
                        type: 'DatePicker',
                      },
                      {
                        id: 'company-call-result-wetzikon-technik',
                        props: {
                          options: [
                            {
                              label: 'Not reached',
                              value: 'not-reached',
                            },
                            {
                              label: 'Interested',
                              value: 'interested',
                            },
                            {
                              label: 'Follow-up',
                              value: 'follow-up',
                            },
                            {
                              label: 'No need',
                              value: 'no-need',
                            },
                          ],
                          orientation: 'horizontal',
                          presentation: 'card',
                          value: 'follow-up',
                        },
                        type: 'RadioGroup',
                      },
                    ],
                    id: 'company-next-step-wetzikon-technik',
                    props: {
                      description: 'A local draft only. No call outcome or date is persisted.',
                      title: 'Next Step',
                    },
                    type: 'Card',
                  },
                ],
                id: 'acquisition-detail-pane',
                props: {
                  accessibilityLabel: 'Selected company detail',
                  flex: 1,
                  p: 'm',
                },
                type: 'View',
              },
            ],
            id: 'acquisition-master-detail',
            props: {
              activePane: 'master',
              desktopMode: 'split',
              masterWidth: 30,
            },
            type: 'MasterDetail',
          },
        ],
        id: 'acquisition-root',
        props: {
          scroll: false,
          width: 'wide',
        },
        type: 'Screen',
      },
      title: 'Acquisition',
    },
    'company-detail-alpenblick-digital': {
      description: 'Local demo company detail with no backend persistence.',
      id: 'company-detail-alpenblick-digital',
      name: 'Alpenblick Digital GmbH detail',
      root: {
        children: [
          {
            id: 'company-back-alpenblick-digital',
            props: {
              children: 'Back to companies',
              variant: 'ghost',
            },
            type: 'Button',
          },
          {
            id: 'company-mark-alpenblick-digital',
            props: {
              alt: 'Generic Acquisition company mark',
              height: 64,
              radius: 'm',
              source: {
                mediaId: 'acquisition-target',
              },
              width: 64,
            },
            type: 'Image',
          },
          {
            id: 'company-title-alpenblick-digital',
            props: {
              level: 1,
              size: 'h1',
              text: 'Alpenblick Digital GmbH',
            },
            type: 'Heading',
          },
          {
            id: 'company-meta-alpenblick-digital',
            props: {
              text: 'UID CHE-208.041.118 · Zürich (ZH) · alpenblick-digital.ch',
              variant: 'bodySmall',
            },
            type: 'Text',
          },
          {
            id: 'company-status-alpenblick-digital',
            props: {
              color: 'primary',
              label: 'Prospect',
            },
            type: 'Badge',
          },
          {
            children: [
              {
                id: 'company-call-alpenblick-digital',
                props: {
                  children: 'Call',
                  variant: 'solid',
                },
                type: 'Button',
              },
              {
                id: 'company-email-alpenblick-digital',
                props: {
                  children: 'Email',
                  variant: 'outline',
                },
                type: 'Button',
              },
              {
                id: 'company-follow-up-alpenblick-digital',
                props: {
                  children: 'Schedule follow-up',
                  variant: 'outline',
                },
                type: 'Button',
              },
            ],
            id: 'company-actions-alpenblick-digital',
            props: {
              accessibilityLabel: 'Company actions',
              direction: 'row',
              gap: 's',
              wrap: true,
            },
            type: 'View',
          },
          {
            id: 'company-overview-alpenblick-digital',
            props: {
              level: 2,
              size: 'h2',
              text: 'Overview',
            },
            type: 'Heading',
          },
          {
            children: [
              {
                id: 'company-name-field-alpenblick-digital',
                props: {
                  text: 'Company name: Alpenblick Digital GmbH',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-uid-field-alpenblick-digital',
                props: {
                  text: 'UID: CHE-208.041.118',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-location-field-alpenblick-digital',
                props: {
                  text: 'Location: Zürich (ZH)',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-website-field-alpenblick-digital',
                props: {
                  text: 'Website: alpenblick-digital.ch',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-status-field-alpenblick-digital',
                props: {
                  text: 'Status: Prospect',
                  variant: 'body',
                },
                type: 'Text',
              },
            ],
            id: 'company-basics-alpenblick-digital',
            props: {
              title: 'Company Basics',
              tone: 'default',
            },
            type: 'Card',
          },
          {
            children: [],
            id: 'company-contacts-alpenblick-digital',
            props: {
              description:
                'Local demo contact records. They are not Zefix data and are not persisted.',
              title: 'Contacts',
            },
            type: 'Card',
          },
          {
            id: 'company-history-heading-alpenblick-digital',
            props: {
              level: 2,
              size: 'h2',
              text: 'History',
            },
            type: 'Heading',
          },
          {
            id: 'company-history-alpenblick-digital',
            props: {
              compact: false,
              items: [],
            },
            type: 'Timeline',
          },
          {
            children: [
              {
                id: 'company-follow-up-date-alpenblick-digital',
                props: {
                  label: 'Current action',
                  required: false,
                  value: '2025-01-22',
                },
                type: 'DatePicker',
              },
              {
                id: 'company-call-result-alpenblick-digital',
                props: {
                  options: [
                    {
                      label: 'Not reached',
                      value: 'not-reached',
                    },
                    {
                      label: 'Interested',
                      value: 'interested',
                    },
                    {
                      label: 'Follow-up',
                      value: 'follow-up',
                    },
                    {
                      label: 'No need',
                      value: 'no-need',
                    },
                  ],
                  orientation: 'horizontal',
                  presentation: 'card',
                  value: 'follow-up',
                },
                type: 'RadioGroup',
              },
            ],
            id: 'company-next-step-alpenblick-digital',
            props: {
              description: 'A local draft only. No call outcome or date is persisted.',
              title: 'Next Step',
            },
            type: 'Card',
          },
        ],
        id: 'company-detail-root-alpenblick-digital',
        props: {
          scroll: true,
          width: 'default',
        },
        type: 'Screen',
      },
      title: 'Alpenblick Digital GmbH',
    },
    'company-detail-seeblick-architektur': {
      description: 'Local demo company detail with no backend persistence.',
      id: 'company-detail-seeblick-architektur',
      name: 'Seeblick Architektur AG detail',
      root: {
        children: [
          {
            id: 'company-back-seeblick-architektur',
            props: {
              children: 'Back to companies',
              variant: 'ghost',
            },
            type: 'Button',
          },
          {
            id: 'company-mark-seeblick-architektur',
            props: {
              alt: 'Generic Acquisition company mark',
              height: 64,
              radius: 'm',
              source: {
                mediaId: 'acquisition-target',
              },
              width: 64,
            },
            type: 'Image',
          },
          {
            id: 'company-title-seeblick-architektur',
            props: {
              level: 1,
              size: 'h1',
              text: 'Seeblick Architektur AG',
            },
            type: 'Heading',
          },
          {
            id: 'company-meta-seeblick-architektur',
            props: {
              text: 'UID CHE-355.109.712 · Rapperswil (SG) · seeblick-architektur.ch',
              variant: 'bodySmall',
            },
            type: 'Text',
          },
          {
            id: 'company-status-seeblick-architektur',
            props: {
              color: 'primary',
              label: 'New',
            },
            type: 'Badge',
          },
          {
            children: [
              {
                id: 'company-call-seeblick-architektur',
                props: {
                  children: 'Call',
                  variant: 'solid',
                },
                type: 'Button',
              },
              {
                id: 'company-email-seeblick-architektur',
                props: {
                  children: 'Email',
                  variant: 'outline',
                },
                type: 'Button',
              },
              {
                id: 'company-follow-up-seeblick-architektur',
                props: {
                  children: 'Schedule follow-up',
                  variant: 'outline',
                },
                type: 'Button',
              },
            ],
            id: 'company-actions-seeblick-architektur',
            props: {
              accessibilityLabel: 'Company actions',
              direction: 'row',
              gap: 's',
              wrap: true,
            },
            type: 'View',
          },
          {
            id: 'company-overview-seeblick-architektur',
            props: {
              level: 2,
              size: 'h2',
              text: 'Overview',
            },
            type: 'Heading',
          },
          {
            children: [
              {
                id: 'company-name-field-seeblick-architektur',
                props: {
                  text: 'Company name: Seeblick Architektur AG',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-uid-field-seeblick-architektur',
                props: {
                  text: 'UID: CHE-355.109.712',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-location-field-seeblick-architektur',
                props: {
                  text: 'Location: Rapperswil (SG)',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-website-field-seeblick-architektur',
                props: {
                  text: 'Website: seeblick-architektur.ch',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-status-field-seeblick-architektur',
                props: {
                  text: 'Status: New',
                  variant: 'body',
                },
                type: 'Text',
              },
            ],
            id: 'company-basics-seeblick-architektur',
            props: {
              title: 'Company Basics',
              tone: 'default',
            },
            type: 'Card',
          },
          {
            children: [],
            id: 'company-contacts-seeblick-architektur',
            props: {
              description:
                'Local demo contact records. They are not Zefix data and are not persisted.',
              title: 'Contacts',
            },
            type: 'Card',
          },
          {
            id: 'company-history-heading-seeblick-architektur',
            props: {
              level: 2,
              size: 'h2',
              text: 'History',
            },
            type: 'Heading',
          },
          {
            id: 'company-history-seeblick-architektur',
            props: {
              compact: false,
              items: [],
            },
            type: 'Timeline',
          },
          {
            children: [
              {
                id: 'company-follow-up-date-seeblick-architektur',
                props: {
                  label: 'Current action',
                  required: false,
                  value: '2025-01-22',
                },
                type: 'DatePicker',
              },
              {
                id: 'company-call-result-seeblick-architektur',
                props: {
                  options: [
                    {
                      label: 'Not reached',
                      value: 'not-reached',
                    },
                    {
                      label: 'Interested',
                      value: 'interested',
                    },
                    {
                      label: 'Follow-up',
                      value: 'follow-up',
                    },
                    {
                      label: 'No need',
                      value: 'no-need',
                    },
                  ],
                  orientation: 'horizontal',
                  presentation: 'card',
                  value: 'follow-up',
                },
                type: 'RadioGroup',
              },
            ],
            id: 'company-next-step-seeblick-architektur',
            props: {
              description: 'A local draft only. No call outcome or date is persisted.',
              title: 'Next Step',
            },
            type: 'Card',
          },
        ],
        id: 'company-detail-root-seeblick-architektur',
        props: {
          scroll: true,
          width: 'default',
        },
        type: 'Screen',
      },
      title: 'Seeblick Architektur AG',
    },
    'company-detail-wetzikon-technik': {
      description: 'Local demo company detail with no backend persistence.',
      id: 'company-detail-wetzikon-technik',
      name: 'Wetzikon Technik AG detail',
      root: {
        children: [
          {
            id: 'company-back-wetzikon-technik',
            props: {
              children: 'Back to companies',
              variant: 'ghost',
            },
            type: 'Button',
          },
          {
            id: 'company-mark-wetzikon-technik',
            props: {
              alt: 'Generic Acquisition company mark',
              height: 64,
              radius: 'm',
              source: {
                mediaId: 'acquisition-target',
              },
              width: 64,
            },
            type: 'Image',
          },
          {
            id: 'company-title-wetzikon-technik',
            props: {
              level: 1,
              size: 'h1',
              text: 'Wetzikon Technik AG',
            },
            type: 'Heading',
          },
          {
            id: 'company-meta-wetzikon-technik',
            props: {
              text: 'UID CHE-412.987.654 · Wetzikon (ZH) · wetzikon-technik.ch',
              variant: 'bodySmall',
            },
            type: 'Text',
          },
          {
            id: 'company-status-wetzikon-technik',
            props: {
              color: 'primary',
              label: 'Prospect',
            },
            type: 'Badge',
          },
          {
            children: [
              {
                id: 'company-call-wetzikon-technik',
                props: {
                  children: 'Call',
                  variant: 'solid',
                },
                type: 'Button',
              },
              {
                id: 'company-email-wetzikon-technik',
                props: {
                  children: 'Email',
                  variant: 'outline',
                },
                type: 'Button',
              },
              {
                id: 'company-follow-up-wetzikon-technik',
                props: {
                  children: 'Schedule follow-up',
                  variant: 'outline',
                },
                type: 'Button',
              },
            ],
            id: 'company-actions-wetzikon-technik',
            props: {
              accessibilityLabel: 'Company actions',
              direction: 'row',
              gap: 's',
              wrap: true,
            },
            type: 'View',
          },
          {
            id: 'company-overview-wetzikon-technik',
            props: {
              level: 2,
              size: 'h2',
              text: 'Overview',
            },
            type: 'Heading',
          },
          {
            children: [
              {
                id: 'company-name-field-wetzikon-technik',
                props: {
                  text: 'Company name: Wetzikon Technik AG',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-uid-field-wetzikon-technik',
                props: {
                  text: 'UID: CHE-412.987.654',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-location-field-wetzikon-technik',
                props: {
                  text: 'Location: Wetzikon (ZH)',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-website-field-wetzikon-technik',
                props: {
                  text: 'Website: wetzikon-technik.ch',
                  variant: 'body',
                },
                type: 'Text',
              },
              {
                id: 'company-status-field-wetzikon-technik',
                props: {
                  text: 'Status: Prospect',
                  variant: 'body',
                },
                type: 'Text',
              },
            ],
            id: 'company-basics-wetzikon-technik',
            props: {
              title: 'Company Basics',
              tone: 'default',
            },
            type: 'Card',
          },
          {
            children: [
              {
                id: 'contact-thomas-meier',
                props: {
                  compact: true,
                  description: 't.meier@wetzikon-technik.ch · +41 44 972 31 20',
                  eyebrow: 'CEO',
                  title: 'Thomas Meier',
                  tone: 'subtle',
                },
                type: 'Card',
              },
              {
                id: 'contact-sandra-keller',
                props: {
                  compact: true,
                  description: 's.keller@wetzikon-technik.ch · +41 44 972 31 25',
                  eyebrow: 'Head of Sales',
                  title: 'Sandra Keller',
                  tone: 'subtle',
                },
                type: 'Card',
              },
            ],
            id: 'company-contacts-wetzikon-technik',
            props: {
              description:
                'Local demo contact records. They are not Zefix data and are not persisted.',
              title: 'Contacts',
            },
            type: 'Card',
          },
          {
            id: 'company-history-heading-wetzikon-technik',
            props: {
              level: 2,
              size: 'h2',
              text: 'History',
            },
            type: 'Heading',
          },
          {
            id: 'company-history-wetzikon-technik',
            props: {
              compact: false,
              items: [
                {
                  description: 'Local demo event.',
                  id: 'added-to-acquisition',
                  marker: {
                    mediaId: 'acquisition-target',
                  },
                  markerAlt: 'Acquisition target marker',
                  meta: '15 Jan 2025, 09:14',
                  status: 'success',
                  title: 'Added to acquisition list',
                },
                {
                  description: 'Local demo event.',
                  id: 'first-call-attempt',
                  marker: {
                    mediaId: 'acquisition-target',
                  },
                  markerAlt: 'Acquisition target marker',
                  meta: '15 Jan 2025, 14:37',
                  status: 'warning',
                  title: 'First call attempt — Not reached',
                },
                {
                  description: 'Local demo follow-up. It is not persisted.',
                  id: 'follow-up-scheduled',
                  marker: {
                    mediaId: 'acquisition-target',
                  },
                  markerAlt: 'Acquisition target marker',
                  meta: '22 Jan 2025, 10:00',
                  status: 'primary',
                  title: 'Follow-up scheduled',
                },
                {
                  description: 'Interested in a product demo. Call again next week.',
                  id: 'note-added',
                  marker: {
                    mediaId: 'acquisition-target',
                  },
                  markerAlt: 'Acquisition target marker',
                  meta: '22 Jan 2025, 10:05',
                  status: 'info',
                  title: 'Note added',
                },
              ],
            },
            type: 'Timeline',
          },
          {
            children: [
              {
                id: 'company-follow-up-date-wetzikon-technik',
                props: {
                  label: 'Current action',
                  required: false,
                  value: '2025-01-22',
                },
                type: 'DatePicker',
              },
              {
                id: 'company-call-result-wetzikon-technik',
                props: {
                  options: [
                    {
                      label: 'Not reached',
                      value: 'not-reached',
                    },
                    {
                      label: 'Interested',
                      value: 'interested',
                    },
                    {
                      label: 'Follow-up',
                      value: 'follow-up',
                    },
                    {
                      label: 'No need',
                      value: 'no-need',
                    },
                  ],
                  orientation: 'horizontal',
                  presentation: 'card',
                  value: 'follow-up',
                },
                type: 'RadioGroup',
              },
            ],
            id: 'company-next-step-wetzikon-technik',
            props: {
              description: 'A local draft only. No call outcome or date is persisted.',
              title: 'Next Step',
            },
            type: 'Card',
          },
        ],
        id: 'company-detail-root-wetzikon-technik',
        props: {
          scroll: true,
          width: 'default',
        },
        type: 'Screen',
      },
      title: 'Wetzikon Technik AG',
    },
  },
  settings: {
    localization: {
      defaultLocale: 'en',
      locales: ['en'],
    },
  },
  state: {
    persistence: false,
    provider: 'legend',
  },
  themes: {
    acquisition: {
      dark: {
        harmony: 'analogous',
        primaryColor: '#A78BFA',
      },
      id: 'acquisition',
      light: {
        harmony: 'analogous',
        primaryColor: '#7C3AED',
      },
      name: 'Acquisition',
      tokens: {
        radii: {
          full: 9999,
          l: 24,
          m: 16,
          none: 0,
          s: 8,
        },
        spacing: {
          l: 24,
          m: 16,
          none: 0,
          s: 8,
          xl: 32,
          xs: 4,
          xxl: 48,
        },
      },
    },
  },
} as const;
