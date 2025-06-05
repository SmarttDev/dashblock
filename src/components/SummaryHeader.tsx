import { SummaryCard } from '@/components/SummaryCard'
import { AlignEndHorizontal, Gauge, Globe, Server } from 'lucide-react'
import { formatCurrency, calculatePriceVariation, hexToGwei, formatGasPrice } from '@/lib/utils'
import {
  getTokenPricesBySymbol,
  getHistoricalTokenPrices,
  getGasPrice,
  getTransactionsPerSecond,
} from '@/lib/data'

export async function SummaryHeader() {
  // Fetch data in parallel for better performance
  const [priceData, historicalEthPrice, gasPrice, tpsData] = await Promise.all([
    getTokenPricesBySymbol(['ETH', 'BTC']),
    getHistoricalTokenPrices({
      symbol: 'ETH',
      startTime: new Date(Date.now() - 86400000).toISOString(),
      endTime: new Date().toISOString(),
      interval: '5m',
      withMarketData: true,
    }),
    getGasPrice(),
    getTransactionsPerSecond(),
  ])

  const [ethPrice, btcPrice] = priceData.data
  const { data: historicalEthPriceData } = historicalEthPrice

  // Convert hex gas price to Gwei
  const gasPriceGwei = hexToGwei(gasPrice.result)

  // Format gas price for display
  const formattedGasPrice = formatGasPrice(gasPriceGwei)

  // Calculate gas cost in USD (approximate)
  // 21000 gas is the standard ETH transfer cost
  const standardTxGas = 21000
  const gasCostInEth = gasPriceGwei * 1e-9 * standardTxGas
  const gasCostInUsd = ethPrice?.prices[0]?.value
    ? (gasCostInEth * Number(ethPrice.prices[0].value)).toFixed(2)
    : '0.00'

  // Calculate price variation between yesterday and today
  const currentEthPrice = ethPrice?.prices[0]?.value

  // Get the first price point from yesterday (24 hours ago)
  const yesterdayEthPrice = historicalEthPriceData?.[0]?.value

  // Calculate price variation percentage
  const priceVariation =
    !currentEthPrice || !yesterdayEthPrice
      ? '--'
      : calculatePriceVariation(currentEthPrice, yesterdayEthPrice)

  return (
    <>
      <SummaryCard
        title="ETHER PRICE"
        value={ethPrice?.prices[0] ? formatCurrency(ethPrice.prices[0].value) : '--'}
        variation={priceVariation}
        subValue={
          ethPrice && btcPrice
            ? `${(Number(ethPrice.prices[0].value) / Number(btcPrice.prices[0].value)).toFixed(6)} BTC`
            : '--'
        }
        icon={<AlignEndHorizontal />}
      />
      <SummaryCard
        title="TRANSACTIONS"
        value={`${(tpsData.dailyTransactions / 1000000).toFixed(2)}M`}
        tooltip="Transactions per day"
        subValue={`${tpsData.transactionsPerSecond} TPS`}
        icon={<Server />}
      />
      <SummaryCard
        title="MARKET CAP"
        value={formatCurrency(
          historicalEthPriceData?.[historicalEthPriceData.length - 1].marketCap
        )}
        icon={<Globe />}
      />
      <SummaryCard
        title="MEDIAN GAS PRICE"
        value={formattedGasPrice}
        subValue={`${formatCurrency(gasCostInUsd)}`}
        icon={<Gauge />}
      />
    </>
  )
}
