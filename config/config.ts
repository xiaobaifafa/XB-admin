import { defineConfig } from 'umi'
import * as path from 'path'
import chainWebpack from './webpack'

const isProduction = process.env.NODE_ENV === 'production'
console.log('isProduction:', isProduction)
export default defineConfig({
  hash: false,
  publicPath: isProduction ? '/assets/admin/' : '/',
  alias: {
    'react-markdown-editor-lite
  fastRefresh: {},
  history: {
    type: 'hash',
  },
  targets: {
    ie: 11,
  },
  title: false,
  ignoreMomentLocale: true,
  locale: {
    default: 'zh-CN',
    antd: false,
    title: false,
    baseNavigator: false,
    baseSeparator: '-',
  },
  manifest: {
    basePath: '/',
  },
  dynamicImport: {
    loading: '@/components/Loading',
  },
  chainWebpack: isProduction ? chainWebpack : undefined,
  chunks: isProduction ? ['vendors', 'compoments', 'umi'] : undefined,
})
: path.resolve(__dirname, '../node_modules/react-markdown-editor-lite/cjs/index.js'),
    // Webpack 4 prefers the CommonJS entry; its ESM named-export interop is
    // incompatible with markdown-it's newer package export map.
    'markdown-it
  fastRefresh: {},
  history: {
    type: 'hash',
  },
  targets: {
    ie: 11,
  },
  title: false,
  ignoreMomentLocale: true,
  locale: {
    default: 'zh-CN',
    antd: false,
    title: false,
    baseNavigator: false,
    baseSeparator: '-',
  },
  manifest: {
    basePath: '/',
  },
  dynamicImport: {
    loading: '@/components/Loading',
  },
  chainWebpack: isProduction ? chainWebpack : undefined,
  chunks: isProduction ? ['vendors', 'compoments', 'umi'] : undefined,
})
: path.resolve(__dirname, '../node_modules/markdown-it/dist/index.cjs.js'),
  },
  nodeModulesTransform: {
    type: 'none',
  },
  extraBabelIncludes: [
    path.resolve(__dirname, '../node_modules/react-markdown-editor-lite'),
    path.resolve(__dirname, '../node_modules/@ant-design/charts'),
    path.resolve(__dirname, '../node_modules/@ant-design/plots'),
    path.resolve(__dirname, '../node_modules/@ant-design/graphs'),
    path.resolve(__dirname, '../node_modules/@ant-design/plots/node_modules/@ant-design/charts-util'),
    path.resolve(__dirname, '../node_modules/@antv/graphlib'),
    path.resolve(__dirname, '../node_modules/@antv/g6'),
    path.resolve(__dirname, '../node_modules/@antv/g6-extension-react'),
    path.resolve(__dirname, '../node_modules/@antv/layout'),
    path.resolve(__dirname, '../node_modules/@antv/layout/lib/node_modules/ml-matrix'),
  ],
  fastRefresh: {},
  history: {
    type: 'hash',
  },
  targets: {
    ie: 11,
  },
  title: false,
  ignoreMomentLocale: true,
  locale: {
    default: 'zh-CN',
    antd: false,
    title: false,
    baseNavigator: false,
    baseSeparator: '-',
  },
  manifest: {
    basePath: '/',
  },
  dynamicImport: {
    loading: '@/components/Loading',
  },
  chainWebpack: isProduction ? chainWebpack : undefined,
  chunks: isProduction ? ['vendors', 'compoments', 'umi'] : undefined,
})
