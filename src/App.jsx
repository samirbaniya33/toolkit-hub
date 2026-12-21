import { useState, useEffect, lazy, Suspense } from 'react';
import { useSettings } from './contexts/SettingsContext';
import './App.css';
import { conversionMap } from './utils/conversionMap';
import { imageConversionMap } from './utils/imageConversionMap';
import { imagesToPdfTool } from './utils/extraImageConversionMap';
import { imageConvertersWithPreview } from './utils/imageConvertersWithPreview';
import { unitConversionMap } from './utils/unitConversionMap';
import { unitConvertersWithPreview } from './utils/unitConvertersWithPreview';
import { hasSampleFile } from './utils/sampleFiles';
import { generatePreview, generateOutputPreview } from './utils/previewUtils';
import { convertersWithPreview } from './utils/convertersWithPreview';
import { downloadFile } from './utils/converters';
import FilePreview from './components/FilePreview';
import SampleFilesButton from './components/SampleFilesButton';
import EnhancedEditor from './components/EnhancedEditor';
import ConstitutionReader from './components/ConstitutionReader';
import PropertyRates from './components/PropertyRates';
import DocumentScanner from './components/DocumentScanner';
import DuplicateFileFinder from './components/DuplicateFileFinder';
import PdfRedactor from './components/PdfRedactor';
import PdfVersionCompare from './components/PdfVersionCompare';
import PerpetualCalendar from './components/PerpetualCalendar';
import AngleMeter from './components/AngleMeter';
import MorseCodeTools from './components/MorseCodeTools';
const UnitConverter = lazy(() => import('./components/UnitConverter'));
const ImagesToPdf = lazy(() => import('./components/ImagesToPdf'));
const InternetSpeedTest = lazy(() => import('./components/InternetSpeedTest'));
const LoanEMICalculator = lazy(() => import('./components/LoanEMICalculator'));
const LoanPrepaymentCalculator = lazy(() => import('./components/LoanPrepaymentCalculator'));
const LoanEligibilityCalculator = lazy(() => import('./components/LoanEligibilityCalculator'));
const CompoundInterestCalculator = lazy(() => import('./components/CompoundInterestCalculator'));
const SIPCalculator = lazy(() => import('./components/SIPCalculator'));
const LumpsumCalculator = lazy(() => import('./components/LumpsumCalculator'));
const FDCalculator = lazy(() => import('./components/FDCalculator'));
const RDCalculator = lazy(() => import('./components/RDCalculator'));
const PPFCalculator = lazy(() => import('./components/PPFCalculator'));
const NPSCalculator = lazy(() => import('./components/NPSCalculator'));
const RetirementCalculator = lazy(() => import('./components/RetirementCalculator'));
const PensionCalculator = lazy(() => import('./components/PensionCalculator'));
const AnnuityCalculator = lazy(() => import('./components/AnnuityCalculator'));
const PostRetirementExpenseCalculator = lazy(() => import('./components/PostRetirementExpenseCalculator'));
const ChildEducationCostCalculator = lazy(() => import('./components/ChildEducationCostCalculator'));
const MarriagePlanningCalculator = lazy(() => import('./components/MarriagePlanningCalculator'));
const AlimonyCalculator = lazy(() => import('./components/AlimonyCalculator'));
const VacationGoalCalculator = lazy(() => import('./components/VacationGoalCalculator'));
const WealthTargetCalculator = lazy(() => import('./components/WealthTargetCalculator'));
const ElectricityBillCalculator = lazy(() => import('./components/ElectricityBillCalculator'));
const SolarPanelRequirementCalculator = lazy(() => import('./components/SolarPanelRequirementCalculator'));
const CarbonFootprintEstimator = lazy(() => import('./components/CarbonFootprintEstimator'));
const WaterConsumptionCalculator = lazy(() => import('./components/WaterConsumptionCalculator'));
const FuelConsumptionCalculator = lazy(() => import('./components/FuelConsumptionCalculator'));
const Base64EncoderDecoder = lazy(() => import('./components/Base64EncoderDecoder'));
const JsonFormatterValidator = lazy(() => import('./components/JsonFormatterValidator'));
const XmlFormatter = lazy(() => import('./components/XmlFormatter'));
const RegexTester = lazy(() => import('./components/RegexTester'));
const UuidGenerator = lazy(() => import('./components/UuidGenerator'));
const HashGenerator = lazy(() => import('./components/HashGenerator'));
const JwtDecoder = lazy(() => import('./components/JwtDecoder'));
const PasswordStrengthChecker = lazy(() => import('./components/PasswordStrengthChecker'));
const CodeMinifierBeautifier = lazy(() => import('./components/CodeMinifierBeautifier'));
const GratuityCalculator = lazy(() => import('./components/GratuityCalculator'));
const IncomeTaxCalculator = lazy(() => import('./components/IncomeTaxCalculator'));
const GSTCalculator = lazy(() => import('./components/GSTCalculator'));
const HRACalculator = lazy(() => import('./components/HRACalculator'));
const HomeLoanCalculator = lazy(() => import('./components/HomeLoanCalculator'));
const MortgageAffordabilityCalculator = lazy(() => import('./components/MortgageAffordabilityCalculator'));
const SimpleInterestCalculator = lazy(() => import('./components/SimpleInterestCalculator'));
const SavingsGoalCalculator = lazy(() => import('./components/SavingsGoalCalculator'));
const LifeInsuranceCalculator = lazy(() => import('./components/LifeInsuranceCalculator'));
const HealthInsuranceCalculator = lazy(() => import('./components/HealthInsuranceCalculator'));
const ROICalculator = lazy(() => import('./components/ROICalculator'));
const ProfitMarginCalculator = lazy(() => import('./components/ProfitMarginCalculator'));
const BreakEvenCalculator = lazy(() => import('./components/BreakEvenCalculator'));
const CAGRCalculator = lazy(() => import('./components/CAGRCalculator'));
const XIRRCalculator = lazy(() => import('./components/XIRRCalculator'));
const CapitalGainsCalculator = lazy(() => import('./components/CapitalGainsCalculator'));
const RentalYieldCalculator = lazy(() => import('./components/RentalYieldCalculator'));
const NetWorthCalculator = lazy(() => import('./components/NetWorthCalculator'));
const EmergencyFundCalculator = lazy(() => import('./components/EmergencyFundCalculator'));
const FIRECalculator = lazy(() => import('./components/FIRECalculator'));
const StockReturnCalculator = lazy(() => import('./components/StockReturnCalculator'));
const LoanComparisonCalculator = lazy(() => import('./components/LoanComparisonCalculator'));
const SalaryTakeHomeCalculator = lazy(() => import('./components/SalaryTakeHomeCalculator'));
const FutureValueCalculator = lazy(() => import('./components/FutureValueCalculator'));
const PresentValueCalculator = lazy(() => import('./components/PresentValueCalculator'));
const InflationImpactCalculator = lazy(() => import('./components/InflationImpactCalculator'));
const RuleOf72Calculator = lazy(() => import('./components/RuleOf72Calculator'));
const IRRCalculator = lazy(() => import('./components/IRRCalculator'));
const MutualFundReturnCalculator = lazy(() => import('./components/MutualFundReturnCalculator'));
const SWPCalculator = lazy(() => import('./components/SWPCalculator'));
const PortfolioAllocationCalculator = lazy(() => import('./components/PortfolioAllocationCalculator'));
const AssetAllocationCalculator = lazy(() => import('./components/AssetAllocationCalculator'));
const SavingsAccountInterestCalculator = lazy(() => import('./components/SavingsAccountInterestCalculator'));
const SeniorCitizenSavingsCalculator = lazy(() => import('./components/SeniorCitizenSavingsCalculator'));
const PostOfficeSavingsCalculator = lazy(() => import('./components/PostOfficeSavingsCalculator'));
const RecurringSavingsGoalCalculator = lazy(() => import('./components/RecurringSavingsGoalCalculator'));
const LoanBalanceCalculator = lazy(() => import('./components/LoanBalanceCalculator'));
const LoanRefinanceCalculator = lazy(() => import('./components/LoanRefinanceCalculator'));
const DebtToIncomeCalculator = lazy(() => import('./components/DebtToIncomeCalculator'));
const CreditCardEmiCalculator = lazy(() => import('./components/CreditCardEmiCalculator'));
const CreditCardInterestCalculator = lazy(() => import('./components/CreditCardInterestCalculator'));
const PersonalLoanVsCreditCardCalculator = lazy(() => import('./components/PersonalLoanVsCreditCardCalculator'));
const SukanyaSamriddhiCalculator = lazy(() => import('./components/SukanyaSamriddhiCalculator'));
const LoanAffordabilityCalculator = lazy(() => import('./components/LoanAffordabilityCalculator'));
const TDSCalculator = lazy(() => import('./components/TDSCalculator'));
const PropertyROICalculator = lazy(() => import('./components/PropertyROICalculator'));
const RentVsBuyCalculator = lazy(() => import('./components/RentVsBuyCalculator'));
const DiscountCalculator = lazy(() => import('./components/DiscountCalculator'));
const PricingCalculator = lazy(() => import('./components/PricingCalculator'));
const InventoryTurnoverCalculator = lazy(() => import('./components/InventoryTurnoverCalculator'));
const MarkupCalculator = lazy(() => import('./components/MarkupCalculator'));
const TaxInclusivePricingCalculator = lazy(() => import('./components/TaxInclusivePricingCalculator'));
const MultiTierDiscountCalculator = lazy(() => import('./components/MultiTierDiscountCalculator'));
const GMROICalculator = lazy(() => import('./components/GMROICalculator'));
const DividendYieldCalculator = lazy(() => import('./components/DividendYieldCalculator'));
const BreakEvenPriceCalculator = lazy(() => import('./components/BreakEvenPriceCalculator'));
const RiskRewardCalculator = lazy(() => import('./components/RiskRewardCalculator'));
const PositionSizeCalculator = lazy(() => import('./components/PositionSizeCalculator'));
const OptionsProfitCalculator = lazy(() => import('./components/OptionsProfitCalculator'));
const FuturesProfitCalculator = lazy(() => import('./components/FuturesProfitCalculator'));
const BMICalculator = lazy(() => import('./components/BMICalculator'));
const BMRCalculator = lazy(() => import('./components/BMRCalculator'));
const IdealWeightCalculator = lazy(() => import('./components/IdealWeightCalculator'));
const WaterIntakeCalculator = lazy(() => import('./components/WaterIntakeCalculator'));
const MacroNutrientCalculator = lazy(() => import('./components/MacroNutrientCalculator'));
const HeartRateZoneCalculator = lazy(() => import('./components/HeartRateZoneCalculator'));
const OvulationCalculator = lazy(() => import('./components/OvulationCalculator'));
const PregnancyDueDateCalculator = lazy(() => import('./components/PregnancyDueDateCalculator'));
const StepDistanceCalculator = lazy(() => import('./components/StepDistanceCalculator'));
const BodyFatCalculator = lazy(() => import('./components/BodyFatCalculator'));
const PercentageCalculator = lazy(() => import('./components/PercentageCalculator'));
const AverageCalculator = lazy(() => import('./components/AverageCalculator'));
const RatioCalculator = lazy(() => import('./components/RatioCalculator'));
const FractionCalculator = lazy(() => import('./components/FractionCalculator'));
const AlgebraEquationSolver = lazy(() => import('./components/AlgebraEquationSolver'));
const MatrixCalculator = lazy(() => import('./components/MatrixCalculator'));
const DeterminantCalculator = lazy(() => import('./components/DeterminantCalculator'));
const LogCalculator = lazy(() => import('./components/LogCalculator'));
const LogTableGenerator = lazy(() => import('./components/LogTableGenerator'));
const ProbabilityCalculator = lazy(() => import('./components/ProbabilityCalculator'));
const StatisticsCalculator = lazy(() => import('./components/StatisticsCalculator'));
const GPACalculator = lazy(() => import('./components/GPACalculator'));
const ScorePercentageCalculator = lazy(() => import('./components/ScorePercentageCalculator'));
const TextAnalyzer = lazy(() => import('./components/TextAnalyzer'));
const TextCaseConverter = lazy(() => import('./components/TextCaseConverter'));
const UrlEncoderDecoder = lazy(() => import('./components/UrlEncoderDecoder'));
const HmacGenerator = lazy(() => import('./components/HmacGenerator'));
const RandomPasswordGenerator = lazy(() => import('./components/RandomPasswordGenerator'));
const ApiKeyGenerator = lazy(() => import('./components/ApiKeyGenerator'));
const QrCodeGenerator = lazy(() => import('./components/QrCodeGenerator'));
const HtmlEscapeUnescape = lazy(() => import('./components/HtmlEscapeUnescape'));
const TimestampConverter = lazy(() => import('./components/TimestampConverter'));
const CronExpressionParser = lazy(() => import('./components/CronExpressionParser'));
const HttpHeaderParser = lazy(() => import('./components/HttpHeaderParser'));
const UserAgentParser = lazy(() => import('./components/UserAgentParser'));
const LogFormatter = lazy(() => import('./components/LogFormatter'));
const DiffChecker = lazy(() => import('./components/DiffChecker'));
const PythonCompiler = lazy(() => import('./components/PythonCompiler'));
const JavaScriptCompiler = lazy(() => import('./components/JavaScriptCompiler'));
const TypeScriptCompiler = lazy(() => import('./components/TypeScriptCompiler'));
const CppCompiler = lazy(() => import('./components/CppCompiler'));
const MockJsonGenerator = lazy(() => import('./components/MockJsonGenerator'));
const FakeDataGenerator = lazy(() => import('./components/FakeDataGenerator'));
const BaseConverter = lazy(() => import('./components/BaseConverter'));
const ColorConverter = lazy(() => import('./components/ColorConverter'));
const CssBoxShadowGenerator = lazy(() => import('./components/CssBoxShadowGenerator'));
const CssGradientGenerator = lazy(() => import('./components/CssGradientGenerator'));
const CssBorderRadiusGenerator = lazy(() => import('./components/CssBorderRadiusGenerator'));
const HtmlTableGenerator = lazy(() => import('./components/HtmlTableGenerator'));
const MarkdownPreviewer = lazy(() => import('./components/MarkdownPreviewer'));
const SqlFormatter = lazy(() => import('./components/SqlFormatter'));
const RandomSampleGenerator = lazy(() => import('./components/RandomSampleGenerator'));
const IpSubnetCalculator = lazy(() => import('./components/IpSubnetCalculator'));
const TimeZoneConverter = lazy(() => import('./components/TimeZoneConverter'));
const ChecksumCalculator = lazy(() => import('./components/ChecksumCalculator'));
const BinaryStringAnalyzer = lazy(() => import('./components/BinaryStringAnalyzer'));
const KeywordDensityChecker = lazy(() => import('./components/KeywordDensityChecker'));
const ReadabilityCalculator = lazy(() => import('./components/ReadabilityCalculator'));
const LoremIpsumGenerator = lazy(() => import('./components/LoremIpsumGenerator'));
const TextRandomizer = lazy(() => import('./components/TextRandomizer'));
const Dictionary = lazy(() => import('./components/Dictionary'));
const Stopwatch = lazy(() => import('./components/Stopwatch'));
const CountdownTimer = lazy(() => import('./components/CountdownTimer'));
const PomodoroTimer = lazy(() => import('./components/PomodoroTimer'));
const GraphPlotter = lazy(() => import('./components/GraphPlotter'));
const PolynomialRoots = lazy(() => import('./components/PolynomialRoots'));
const ComplexCalculator = lazy(() => import('./components/ComplexCalculator'));
const InequalitySolver = lazy(() => import('./components/InequalitySolver'));
const AlgebraicExpressionExpander = lazy(() => import('./components/AlgebraicExpressionExpander'));
const SystemSolver = lazy(() => import('./components/SystemSolver'));
const MatrixInverseCalculator = lazy(() => import('./components/MatrixInverseCalculator'));
const MatrixRankCalculator = lazy(() => import('./components/MatrixRankCalculator'));
const MatrixDecompositionCalculator = lazy(() => import('./components/MatrixDecompositionCalculator'));
const EigenCalculator = lazy(() => import('./components/EigenCalculator'));
const VectorCalculator = lazy(() => import('./components/VectorCalculator'));
const LinearTransformationVisualizer = lazy(() => import('./components/LinearTransformationVisualizer'));
const ZScoreCalculator = lazy(() => import('./components/ZScoreCalculator'));
const HypothesisTestingCalculator = lazy(() => import('./components/HypothesisTestingCalculator'));
const RegressionCalculator = lazy(() => import('./components/RegressionCalculator'));
const ProbabilityDistributionsCalculator = lazy(() => import('./components/ProbabilityDistributionsCalculator'));
const BayesianCalculator = lazy(() => import('./components/BayesianCalculator'));
const CalculusTool = lazy(() => import('./components/CalculusTool'));
const SeriesCalculator = lazy(() => import('./components/SeriesCalculator'));
const FourierSeriesVisualizer = lazy(() => import('./components/FourierSeriesVisualizer'));
const GeometryCoordinateCalculator = lazy(() => import('./components/GeometryCoordinateCalculator'));
const Geometry3DCalculator = lazy(() => import('./components/Geometry3DCalculator'));
const TriangleSolver = lazy(() => import('./components/TriangleSolver'));
const NumberTheoryCalculator = lazy(() => import('./components/NumberTheoryCalculator'));
const SequenceGenerator = lazy(() => import('./components/SequenceGenerator'));
const SetOperationsCalculator = lazy(() => import('./components/SetOperationsCalculator'));
const TruthTableGenerator = lazy(() => import('./components/TruthTableGenerator'));
const LogicGateSimulator = lazy(() => import('./components/LogicGateSimulator'));
const GraphTheoryCalculator = lazy(() => import('./components/GraphTheoryCalculator'));
const RootFindingCalculator = lazy(() => import('./components/RootFindingCalculator'));
const NumericalIntegrationCalculator = lazy(() => import('./components/NumericalIntegrationCalculator'));
const InterpolationCalculator = lazy(() => import('./components/InterpolationCalculator'));
const FunctionPlotter = lazy(() => import('./components/FunctionPlotter'));
const ParametricCurvePlotter = lazy(() => import('./components/ParametricCurvePlotter'));
const VectorFieldVisualizer = lazy(() => import('./components/VectorFieldVisualizer'));
const ComplexPlanePlotter = lazy(() => import('./components/ComplexPlanePlotter'));
const InequalityGraphTool = lazy(() => import('./components/InequalityGraphTool'));
const ComplexNumberCalculator = lazy(() => import('./components/ComplexNumberCalculator'));
const LaplaceTransformCalculator = lazy(() => import('./components/LaplaceTransformCalculator'));
const MolarMassCalculator = lazy(() => import('./components/MolarMassCalculator'));
const StoichiometryCalculator = lazy(() => import('./components/StoichiometryCalculator'));
const EmpiricalFormulaCalculator = lazy(() => import('./components/EmpiricalFormulaCalculator'));
const YieldCalculator = lazy(() => import('./components/YieldCalculator'));
const ReactionBalancer = lazy(() => import('./components/ReactionBalancer'));
const ConcentrationCalculator = lazy(() => import('./components/ConcentrationCalculator'));
const pHCalculator = lazy(() => import('./components/pHCalculator'));
const BufferCalculator = lazy(() => import('./components/BufferCalculator'));
const TitrationCalculator = lazy(() => import('./components/TitrationCalculator'));
const GasLawCalculator = lazy(() => import('./components/GasLawCalculator'));
const ThermodynamicsCalculator = lazy(() => import('./components/ThermodynamicsCalculator'));
const ElectrochemistryCalculator = lazy(() => import('./components/ElectrochemistryCalculator'));
const RedoxBalancer = lazy(() => import('./components/RedoxBalancer'));
const OrganicChemistryCalculator = lazy(() => import('./components/OrganicChemistryCalculator'));
const KineticsCalculator = lazy(() => import('./components/KineticsCalculator'));
const AtomicCalculator = lazy(() => import('./components/AtomicCalculator'));
const SpectrophotometryCalculator = lazy(() => import('./components/SpectrophotometryCalculator'));
const PhysicalChemistryCalculator = lazy(() => import('./components/PhysicalChemistryCalculator'));
const MolecularVisualizerCalculator = lazy(() => import('./components/MolecularVisualizerCalculator'));
const IUPACNameGenerator = lazy(() => import('./components/IUPACNameGenerator'));
const MechanicsCalculator = lazy(() => import('./components/MechanicsCalculator'));
const RotationalMechanicsCalculator = lazy(() => import('./components/RotationalMechanicsCalculator'));
const PhysicsThermodynamicsCalculator = lazy(() => import('./components/PhysicsThermodynamicsCalculator'));
const ElectromagnetismCalculator = lazy(() => import('./components/ElectromagnetismCalculator'));
const ModernPhysicsCalculator = lazy(() => import('./components/ModernPhysicsCalculator'));
const FluidMechanicsCalculator = lazy(() => import('./components/FluidMechanicsCalculator'));
const GravitationCalculator = lazy(() => import('./components/GravitationCalculator'));
const WavesOpticsCalculator = lazy(() => import('./components/WavesOpticsCalculator'));
const PhysicsVisualizer = lazy(() => import('./components/PhysicsVisualizer'));
const GeneticsCalculator = lazy(() => import('./components/GeneticsCalculator'));
const MolecularBiologyCalculator = lazy(() => import('./components/MolecularBiologyCalculator'));
const CellBiologyCalculator = lazy(() => import('./components/CellBiologyCalculator'));
const BiochemistryCalculator = lazy(() => import('./components/BiochemistryCalculator'));
const HealthCalculator = lazy(() => import('./components/HealthCalculator'));
const MicrobiologyCalculator = lazy(() => import('./components/MicrobiologyCalculator'));
const EcologyCalculator = lazy(() => import('./components/EcologyCalculator'));
const LabCalculator = lazy(() => import('./components/LabCalculator'));
const EvolutionCalculator = lazy(() => import('./components/EvolutionCalculator'));
const BioinformaticsCalculator = lazy(() => import('./components/BioinformaticsCalculator'));
const PlantPhysiologyCalculator = lazy(() => import('./components/PlantPhysiologyCalculator'));
const ReproductiveBiologyCalculator = lazy(() => import('./components/ReproductiveBiologyCalculator'));
const BiotechCalculator = lazy(() => import('./components/BiotechCalculator'));
const TaxonomyCalculator = lazy(() => import('./components/TaxonomyCalculator'));
const GeographyCalculator = lazy(() => import('./components/GeographyCalculator'));
const ClimateCalculator = lazy(() => import('./components/ClimateCalculator'));
const GeologyCalculator = lazy(() => import('./components/GeologyCalculator'));
const CartographyCalculator = lazy(() => import('./components/CartographyCalculator'));
const OceanographyCalculator = lazy(() => import('./components/OceanographyCalculator'));
const PhotoEditor = lazy(() => import('./components/PhotoEditor'));
const AesEncryptor = lazy(() => import('./components/AesEncryptor'));
const AudioTools = lazy(() => import('./components/AudioTools'));
const AudioVisualizer = lazy(() => import('./components/AudioVisualizer'));
const PianoKeyboard = lazy(() => import('./components/PianoKeyboard'));
const ResistorColorCode = lazy(() => import('./components/ResistorColorCode'));
const PriceUnitComparator = lazy(() => import('./components/PriceUnitComparator'));
const BatchRenamer = lazy(() => import('./components/BatchRenamer'));
const ImageMetadataRemover = lazy(() => import('./components/ImageMetadataRemover'));
const WatermarkTool = lazy(() => import('./components/WatermarkTool'));
const VideoFrameExtractor = lazy(() => import('./components/VideoFrameExtractor'));
const ScreenRecorder = lazy(() => import('./components/ScreenRecorder'));
const VideoEditor = lazy(() => import('./components/VideoEditor'));
const VideoCalculators = lazy(() => import('./components/VideoCalculators'));
const SubtitleTimeShifter = lazy(() => import('./components/SubtitleTimeShifter'));
const CinematographyTools = lazy(() => import('./components/CinematographyTools'));
const PdfTools = lazy(() => import('./components/PdfTools'));
const SalaryIncrementTracker = lazy(() => import('./components/SalaryIncrementTracker'));
const HtmlPlayground = lazy(() => import('./components/HtmlPlayground'));
const TrigonometryCalculator = lazy(() => import('./components/TrigonometryCalculator'));
const ScientificCalculator = lazy(() => import('./components/ScientificCalculator'));
const RomanNumeralConverter = lazy(() => import('./components/RomanNumeralConverter'));
const ScientificNotationConverter = lazy(() => import('./components/ScientificNotationConverter'));
const TimeCalculator = lazy(() => import('./components/TimeCalculator'));
const BigNumberCalculator = lazy(() => import('./components/BigNumberCalculator'));
const ZTableGenerator = lazy(() => import('./components/ZTableGenerator'));
const DiceRoller = lazy(() => import('./components/DiceRoller'));
const CoinFlipper = lazy(() => import('./components/CoinFlipper'));
const PolynomialCalculator = lazy(() => import('./components/PolynomialCalculator'));
const Geometry2DCalculator = lazy(() => import('./components/Geometry2DCalculator'));
const VoltageDividerCalculator = lazy(() => import('./components/VoltageDividerCalculator'));
const WireGaugeCalculator = lazy(() => import('./components/WireGaugeCalculator'));
const DbmConverter = lazy(() => import('./components/DbmConverter'));
const GearRatioCalculator = lazy(() => import('./components/GearRatioCalculator'));
const BeamDeflectionCalculator = lazy(() => import('./components/BeamDeflectionCalculator'));
const StressStrainCalculator = lazy(() => import('./components/StressStrainCalculator'));
const HeatTransferCalculator = lazy(() => import('./components/HeatTransferCalculator'));
const PascalsTriangleGenerator = lazy(() => import('./components/PascalsTriangleGenerator'));
const ContinuedFractionConverter = lazy(() => import('./components/ContinuedFractionConverter'));
const ChineseRemainderTheoremSolver = lazy(() => import('./components/ChineseRemainderTheoremSolver'));
const HalfLifeCalculator = lazy(() => import('./components/HalfLifeCalculator'));
const SeriesParallelResistorCalculator = lazy(() => import('./components/SeriesParallelResistorCalculator'));
const SeriesParallelCapacitorCalculator = lazy(() => import('./components/SeriesParallelCapacitorCalculator'));
const SeriesParallelInductorCalculator = lazy(() => import('./components/SeriesParallelInductorCalculator'));
const RcRlTimeConstantCalculator = lazy(() => import('./components/RcRlTimeConstantCalculator'));
const RlcResonanceCalculator = lazy(() => import('./components/RlcResonanceCalculator'));
const CapacitorCodeDecoder = lazy(() => import('./components/CapacitorCodeDecoder'));
const SmdResistorCodeDecoder = lazy(() => import('./components/SmdResistorCodeDecoder'));
const Timer555Calculator = lazy(() => import('./components/Timer555Calculator'));
const OpAmpGainCalculator = lazy(() => import('./components/OpAmpGainCalculator'));
const Lm317Calculator = lazy(() => import('./components/Lm317Calculator'));
const BatteryLifeCalculator = lazy(() => import('./components/BatteryLifeCalculator'));
const AcRmsPeakConverter = lazy(() => import('./components/AcRmsPeakConverter'));
const PowerFactorCalculator = lazy(() => import('./components/PowerFactorCalculator'));
const TransformerCalculator = lazy(() => import('./components/TransformerCalculator'));
const LowHighPassFilterCalculator = lazy(() => import('./components/LowHighPassFilterCalculator'));
const ColorPaletteGenerator = lazy(() => import('./components/ColorPaletteGenerator'));
const ColorContrastChecker = lazy(() => import('./components/ColorContrastChecker'));
const ColorMixer = lazy(() => import('./components/ColorMixer'));
const ColorBlindnessSimulator = lazy(() => import('./components/ColorBlindnessSimulator'));
const FontSizeScaleCalculator = lazy(() => import('./components/FontSizeScaleCalculator'));
const AspectRatioCalculator = lazy(() => import('./components/AspectRatioCalculator'));
const CssGridCalculator = lazy(() => import('./components/CssGridCalculator'));
const SocialMediaImageSizer = lazy(() => import('./components/SocialMediaImageSizer'));
const MetaTagGenerator = lazy(() => import('./components/MetaTagGenerator'));
const WordCharacterCounter = lazy(() => import('./components/WordCharacterCounter'));
const AgeCalculator = lazy(() => import('./components/AgeCalculator'));
const TipCalculator = lazy(() => import('./components/TipCalculator'));
const DateDifferenceCalculator = lazy(() => import('./components/DateDifferenceCalculator'));
const SpacingScaleGenerator = lazy(() => import('./components/SpacingScaleGenerator'));
const LineHeightCalculator = lazy(() => import('./components/LineHeightCalculator'));
const FaviconGenerator = lazy(() => import('./components/FaviconGenerator'));
const TFRCalculator = lazy(() => import('./components/TFRCalculator'));
import FinanceFallbackChart from './components/FinanceFallbackChart';
// import ScreenRecorder from './components/ScreenRecorder';
const Papa = lazy(() => import('papaparse'));

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedConversion, setSelectedConversion] = useState('');
  const [videoEditorInput, setVideoEditorInput] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [message, setMessage] = useState('');
  const [inputPreview, setInputPreview] = useState(null);
  const [outputPreview, setOutputPreview] = useState(null);
  const [convertedBlob, setConvertedBlob] = useState(null);
  const [htmlInput, setHtmlInput] = useState('');
  const [showHtmlInput, setShowHtmlInput] = useState(false);
  const [htmlPreviewModal, setHtmlPreviewModal] = useState(false);
  const [editedFileContent, setEditedFileContent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { currency, setCurrency, currencySymbol, currencies, unitSystem, setUnitSystem, unitSystems } = useSettings();
  const [isEditing, setIsEditing] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [quality, setQuality] = useState(0.9);
  const [unitInputValue, setUnitInputValue] = useState('');
  const [activeWelcomeSection, setActiveWelcomeSection] = useState(null);
  const [targetSizeKB, setTargetSizeKB] = useState(100);
  const [svgSize, setSvgSize] = useState({ width: '', height: '' });
  const [isSampleFile, setIsSampleFile] = useState(false);

  // Get image conversions from imageConversionMap
  const imageConversions = Object.entries(imageConversionMap).map(([key, value]) => ({
    key,
    ...value,
    category: getCategoryForImageConversion(value.fromType)
  })).concat(imagesToPdfTool);

  // Helper to categorize image conversions
  function getCategoryForImageConversion(fromType) {
    switch (fromType) {
      case 'png': return 'PNG Conversions';
      case 'jpeg':
      case 'jpg': return 'JPEG Conversions';
      case 'webp': return 'WebP Conversions';
      case 'gif': return 'GIF Conversions';
      case 'heic': return 'HEIC Conversions';
      case 'avif': return 'AVIF Conversions';
      case 'tiff': return 'TIFF Conversions';
      case 'bmp': return 'BMP Conversions';
      case 'svg': return 'SVG Conversions';
      default: return 'Image Conversions';
    }
  }

  // Organize image conversions by category
  const organizeImagesByCategory = () => {
    const categories = {};
    imageConversions.forEach((conv) => {
      if (!categories[conv.category]) {
        categories[conv.category] = [];
      }
      categories[conv.category].push(conv);
    });
    return Object.entries(categories);
  };

  const categorizedImages = organizeImagesByCategory();

  // Get unit conversions from unitConversionMap
  const unitConversions = Object.entries(unitConversionMap).map(([key, value]) => ({
    key,
    ...value
  }));

  // Organize unit conversions by category
  const organizeUnitsByCategory = () => {
    const categories = {};
    unitConversions.forEach((conv) => {
      if (!categories[conv.category]) {
        categories[conv.category] = [];
      }
      categories[conv.category].push(conv);
    });
    return Object.entries(categories);
  };

  const categorizedUnits = organizeUnitsByCategory();

  // Helper to check if current conversion is a unit conversion
  const isUnitConversion = () => {
    return unitConversionMap[selectedConversion] !== undefined;
  };

  // Helper to check if current conversion is a financial calculator
  const isFinancialCalculator = () => {
    return financialCalculators.some(calc => calc.key === selectedConversion);
  };

  // Tool catalog
  const financialCalculators = [
    // Loan Calculators
    { key: 'loan-emi', label: 'Loan EMI Calculator', category: 'Loan Calculators', description: 'Calculate monthly loan payments' },
    { key: 'loan-eligibility', label: 'Loan Eligibility Calculator', category: 'Loan Calculators', description: 'Check loan eligibility amount' },
    { key: 'loan-prepayment', label: 'Loan Prepayment Calculator', category: 'Loan Calculators', description: 'Calculate prepayment benefits' },
    { key: 'loan-balance', label: 'Loan Balance / Outstanding Calculator', category: 'Loan Calculators', description: 'Outstanding balance after payments' },
    { key: 'loan-refinance', label: 'Loan Refinance Calculator', category: 'Loan Calculators', description: 'Compare refinance savings' },
    { key: 'dti-calculator', label: 'Debt-to-Income Ratio Calculator', category: 'Loan Calculators', description: 'Monthly debt burden ratio' },
    { key: 'credit-card-emi', label: 'Credit Card EMI Calculator', category: 'Loan Calculators', description: 'EMI for credit card balance' },
    { key: 'credit-card-interest', label: 'Credit Card Interest Calculator', category: 'Loan Calculators', description: 'Interest cost on card balance' },
    { key: 'personal-loan-vs-cc', label: 'Personal Loan vs Credit Card Comparison', category: 'Loan Calculators', description: 'Compare payoff costs' },
    { key: 'loan-affordability', label: 'Loan Affordability Calculator', category: 'Loan Calculators', description: 'Affordable loan amount by income' },

    // Investment Calculators
    { key: 'sip-calculator', label: 'SIP Calculator', category: 'Investment Calculators', description: 'Systematic Investment Plan returns' },
    { key: 'lumpsum-calculator', label: 'Lumpsum Calculator', category: 'Investment Calculators', description: 'One-time investment returns' },
    { key: 'fd-calculator', label: 'Fixed Deposit Calculator', category: 'Investment Calculators', description: 'FD maturity amount' },
    { key: 'rd-calculator', label: 'Recurring Deposit Calculator', category: 'Investment Calculators', description: 'RD maturity amount' },
    { key: 'ppf-calculator', label: 'PPF Calculator', category: 'Investment Calculators', description: 'Public Provident Fund returns' },
    { key: 'nps-calculator', label: 'NPS Calculator', category: 'Investment Calculators', description: 'National Pension Scheme returns' },
    { key: 'mutual-fund-return', label: 'Mutual Fund Return Calculator', category: 'Investment Calculators', description: 'SIP or lumpsum returns' },
    { key: 'swp-calculator', label: 'SWP Calculator', category: 'Investment Calculators', description: 'Systematic withdrawal plan' },
    { key: 'portfolio-allocation', label: 'Portfolio Allocation Calculator', category: 'Investment Calculators', description: 'Current vs target allocation' },
    { key: 'asset-allocation', label: 'Asset Allocation Calculator', category: 'Investment Calculators', description: 'Suggested allocation by risk profile' },

    // Retirement Planning
    { key: 'retirement-calculator', label: 'Retirement Calculator', category: 'Retirement Planning', description: 'Plan your retirement corpus' },
    { key: 'pension-calculator', label: 'Pension Calculator', category: 'Retirement Planning', description: 'Estimate monthly pension payout' },
    { key: 'annuity-calculator', label: 'Annuity Calculator', category: 'Retirement Planning', description: 'Payout from corpus over time' },
    { key: 'post-retirement-expense', label: 'Post-Retirement Expense Calculator', category: 'Retirement Planning', description: 'Projected retirement spending' },
    { key: 'gratuity-calculator', label: 'Gratuity Calculator', category: 'Retirement Planning', description: 'Calculate gratuity amount' },

    // Goal-Based Planning
    { key: 'child-education-cost', label: 'Child Education Cost Calculator', category: 'Goal-Based Planning', description: 'Education cost projection' },
    { key: 'marriage-planning', label: 'Marriage Planning Calculator', category: 'Goal-Based Planning', description: 'Marriage budget planning' },
    { key: 'alimony-calculator', label: 'Alimony Calculator', category: 'Goal-Based Planning', description: 'Estimate alimony per Indian law' },
    { key: 'vacation-goal', label: 'Vacation Goal Calculator', category: 'Goal-Based Planning', description: 'Vacation savings goal' },
    { key: 'wealth-target', label: 'Wealth Target Calculator', category: 'Goal-Based Planning', description: 'Target corpus planning' },

    // Energy & Utility Tools
    { key: 'electricity-bill', label: 'Electricity Bill Calculator', category: 'Energy & Utility Tools', description: 'Estimate electricity bill' },
    { key: 'solar-panel-requirement', label: 'Solar Panel Requirement Calculator', category: 'Energy & Utility Tools', description: 'System size and panel count' },
    { key: 'carbon-footprint', label: 'Carbon Footprint Estimator', category: 'Energy & Utility Tools', description: 'Monthly and annual emissions' },
    { key: 'water-consumption', label: 'Water Consumption Calculator', category: 'Energy & Utility Tools', description: 'Household water usage' },
    { key: 'fuel-consumption', label: 'Fuel Consumption Calculator', category: 'Energy & Utility Tools', description: 'Fuel needed and cost' },

    // Developer / IT Tools
    { key: 'internet-speed-test', label: 'Internet Speed Test', category: 'Developer / IT Tools', description: 'Measure download, upload and response time' },
    { key: 'base64-tool', label: 'Base64 Encoder / Decoder', category: 'Developer / IT Tools', description: 'Encode or decode Base64' },
    { key: 'json-formatter', label: 'JSON Formatter / Validator', category: 'Developer / IT Tools', description: 'Pretty-print JSON' },
    { key: 'xml-formatter', label: 'XML Formatter', category: 'Developer / IT Tools', description: 'Format and validate XML' },
    { key: 'regex-tester', label: 'Regex Tester', category: 'Developer / IT Tools', description: 'Test regular expressions' },
    { key: 'uuid-generator', label: 'UUID Generator', category: 'Developer / IT Tools', description: 'Generate UUIDs' },
    { key: 'hash-generator', label: 'Hash Generator', category: 'Developer / IT Tools', description: 'Generate hashes' },
    { key: 'jwt-decoder', label: 'JWT Decoder', category: 'Developer / IT Tools', description: 'Decode JWT payload' },
    { key: 'password-strength', label: 'Password Strength Checker', category: 'Developer / IT Tools', description: 'Check password strength' },
    { key: 'url-encoder', label: 'URL Encoder / Decoder', category: 'Developer / IT Tools', description: 'Encode or decode URL strings' },
    { key: 'hmac-generator', label: 'HMAC Generator', category: 'Developer / IT Tools', description: 'Generate HMAC signatures' },
    { key: 'password-generator', label: 'Random Password Generator', category: 'Developer / IT Tools', description: 'Generate secure random passwords' },
    { key: 'api-key-generator', label: 'API Key Generator', category: 'Developer / IT Tools', description: 'Generate random API keys' },
    { key: 'qr-code-generator', label: 'QR Code Generator', category: 'Developer / IT Tools', description: 'Generate QR codes locally' },
    { key: 'html-escape', label: 'HTML Escape / Unescape', category: 'Developer / IT Tools', description: 'Convert special characters to/from HTML entities' },

    // Debugging / Testing Tools
    { key: 'timestamp-converter', label: 'Timestamp Converter', category: 'Debugging / Testing Tools', description: 'Convert Unix timestamps to dates' },
    { key: 'cron-parser', label: 'Cron Expression Parser', category: 'Debugging / Testing Tools', description: 'Parse cron expressions' },
    { key: 'http-header-parser', label: 'HTTP Header Parser', category: 'Debugging / Testing Tools', description: 'Parse HTTP headers' },
    { key: 'user-agent-parser', label: 'User Agent Parser', category: 'Debugging / Testing Tools', description: 'Parse user agent strings' },
    { key: 'log-formatter', label: 'Log Formatter', category: 'Debugging / Testing Tools', description: 'Format and filter logs' },
    { key: 'diff-checker', label: 'Diff Checker', category: 'Debugging / Testing Tools', description: 'Compare two texts' },
    { key: 'python-compiler', label: 'Python Compiler', category: 'Debugging / Testing Tools', description: 'Run Python code in browser' },
    { key: 'javascript-compiler', label: 'JavaScript Compiler', category: 'Debugging / Testing Tools', description: 'Run JavaScript code in browser' },
    { key: 'typescript-compiler', label: 'TypeScript Compiler', category: 'Debugging / Testing Tools', description: 'Compile & run TypeScript' },
    { key: 'cpp-compiler', label: 'C/C++ Compiler', category: 'Debugging / Testing Tools', description: 'Run C/C++ code in browser' },
    { key: 'html-playground', label: 'HTML/CSS/JS Playground', category: 'Debugging / Testing Tools', description: 'Live HTML/CSS/JS editor with preview' },
    { key: 'mock-json-generator', label: 'Mock JSON Generator', category: 'Debugging / Testing Tools', description: 'Generate mock JSON data' },
    { key: 'fake-data-generator', label: 'Fake Data Generator', category: 'Debugging / Testing Tools', description: 'Generate fake data for testing' },

    // Developer Math Tools
    { key: 'ip-subnet-calculator', label: 'IP Subnet / CIDR Calculator', category: 'Developer Math Tools', description: 'Calculate subnet details' },
    { key: 'timezone-converter', label: 'Time Zone Converter', category: 'Developer Math Tools', description: 'Convert between time zones' },
    { key: 'checksum-calculator', label: 'Checksum Calculator', category: 'Developer Math Tools', description: 'Calculate checksums and hashes' },
    { key: 'binary-string-analyzer', label: 'Binary String Analyzer', category: 'Developer Math Tools', description: 'Analyze binary/hex/text data' },

    // Text & Document Tools
    { key: 'text-analyzer', label: 'Text Analyzer', category: 'Text & Document Tools', description: 'Word, character, sentence count & reading time' },
    { key: 'text-case-converter', label: 'Text Case Converter', category: 'Text & Document Tools', description: 'Convert between text cases' },
    { key: 'markdown-previewer', label: 'Markdown Previewer', category: 'Text & Document Tools', description: 'Preview Markdown as HTML' },
    { key: 'keyword-density', label: 'Keyword Density Checker', category: 'Text & Document Tools', description: 'Analyze keyword frequency' },
    { key: 'readability-calculator', label: 'Readability Score Calculator', category: 'Text & Document Tools', description: 'Flesch, Fog, SMOG scores' },
    { key: 'lorem-ipsum', label: 'Lorem Ipsum Generator', category: 'Text & Document Tools', description: 'Generate placeholder text' },
    { key: 'text-randomizer', label: 'Text Randomizer', category: 'Text & Document Tools', description: 'Shuffle lines/words/chars' },
    { key: 'constitution', label: 'Constitution of India', category: 'Text & Document Tools', description: 'Search Articles, Parts and Schedules offline' },
    { key: 'dictionary', label: 'Dictionary (English, Hindi, Marathi)', category: 'Text & Document Tools', description: 'Offline meanings, examples & synonyms' },

    // CSS / Design Tools
    { key: 'base-converter', label: 'Base Converter', category: 'CSS / Design Tools', description: 'Binary/Hex/Decimal conversion' },
    { key: 'color-converter', label: 'Color Converter', category: 'CSS / Design Tools', description: 'HEX/RGB/HSL conversion' },
    { key: 'css-box-shadow', label: 'CSS Box Shadow Generator', category: 'CSS / Design Tools', description: 'Generate box shadow CSS' },
    { key: 'css-gradient', label: 'CSS Gradient Generator', category: 'CSS / Design Tools', description: 'Create CSS gradients' },
    { key: 'css-border-radius', label: 'CSS Border Radius Generator', category: 'CSS / Design Tools', description: 'Generate border radius CSS' },
    { key: 'html-table-generator', label: 'HTML Table Generator', category: 'CSS / Design Tools', description: 'Generate HTML tables' },
    { key: 'sql-formatter', label: 'SQL Formatter', category: 'CSS / Design Tools', description: 'Format SQL queries' },

    // Tax Calculators
    { key: 'income-tax', label: 'Income Tax Calculator', category: 'Tax Calculators', description: 'Calculate income tax liability' },
    { key: 'gst-calculator', label: 'GST Calculator', category: 'Tax Calculators', description: 'Calculate GST on products' },
    { key: 'hra-calculator', label: 'HRA Calculator', category: 'Tax Calculators', description: 'House Rent Allowance exemption' },
    { key: 'tds-calculator', label: 'TDS Calculator', category: 'Tax Calculators', description: 'Tax deducted at source' },

    // Health Calculators
    { key: 'bmi-calculator', label: 'BMI Calculator', category: 'Health Calculators', description: 'Body Mass Index' },
    { key: 'bmr-calculator', label: 'BMR Calculator', category: 'Health Calculators', description: 'Basal metabolic rate' },
    { key: 'ideal-weight', label: 'Ideal Weight Calculator', category: 'Health Calculators', description: 'Ideal body weight' },
    { key: 'water-intake', label: 'Water Intake Calculator', category: 'Health Calculators', description: 'Daily water needs' },
    { key: 'macro-nutrients', label: 'Macro Nutrient Calculator', category: 'Health Calculators', description: 'Macros from calories' },
    { key: 'heart-rate-zones', label: 'Heart Rate Zone Calculator', category: 'Health Calculators', description: 'Training zones' },
    { key: 'ovulation-calculator', label: 'Ovulation / Fertility Calculator', category: 'Health Calculators', description: 'Fertile window dates' },
    { key: 'pregnancy-due-date', label: 'Pregnancy Due Date Calculator', category: 'Health Calculators', description: 'Estimated due date' },
    { key: 'step-distance', label: 'Step / Distance Calculator', category: 'Health Calculators', description: 'Steps to distance' },
    { key: 'body-fat', label: 'Body Fat Calculator', category: 'Health Calculators', description: 'US Navy method' },
    { key: 'tfr-calculator', label: 'TFR Calculator', category: 'Health Calculators', description: 'Total Fertility Rate calculator' },

    // Personal & Productivity
    { key: 'stopwatch', label: 'Stopwatch', category: 'Personal & Productivity', description: 'Stopwatch with laps' },
    { key: 'countdown-timer', label: 'Countdown Timer', category: 'Personal & Productivity', description: 'Simple countdown timer' },
    { key: 'pomodoro-timer', label: 'Pomodoro Timer', category: 'Personal & Productivity', description: 'Focus and break timer' },

    // Education & Mathematics
    { key: 'percentage-calculator', label: 'Percentage Calculator', category: 'Education & Mathematics', description: 'Percentages and change' },
    { key: 'average-calculator', label: 'Average Calculator', category: 'Education & Mathematics', description: 'Mean of values' },
    { key: 'ratio-calculator', label: 'Ratio Calculator', category: 'Education & Mathematics', description: 'Simplify ratios' },
    { key: 'fraction-calculator', label: 'Fraction Calculator', category: 'Education & Mathematics', description: 'Fraction operations' },
    { key: 'algebra-solver', label: 'Algebra Equation Solver', category: 'Education & Mathematics', description: 'Linear and quadratic' },
    { key: 'matrix-calculator', label: 'Matrix Calculator', category: 'Education & Mathematics', description: 'Add/subtract/multiply' },
    { key: 'determinant-calculator', label: 'Determinant Calculator', category: 'Education & Mathematics', description: '2x2 and 3x3' },
    { key: 'log-calculator', label: 'Log Calculator', category: 'Education & Mathematics', description: 'Logarithms' },
    { key: 'log-table', label: 'Log Table Generator', category: 'Education & Mathematics', description: 'Classic log & antilog tables' },
    { key: 'trigonometry', label: 'Trigonometry Calculator', category: 'Education & Mathematics', description: 'Trig functions, triangles, unit circle' },
    { key: 'scientific-calculator', label: 'Scientific Calculator', category: 'Education & Mathematics', description: 'Full scientific calculator with memory' },
    { key: 'roman-numeral', label: 'Roman Numeral Converter', category: 'Education & Mathematics', description: 'Decimal to Roman & Roman to Decimal' },
    { key: 'scientific-notation', label: 'Scientific Notation Converter', category: 'Education & Mathematics', description: 'Standard ↔ Scientific notation' },
    { key: 'time-calculator', label: 'Time Calculator', category: 'Education & Mathematics', description: 'Add/subtract time, duration, time zones' },
    { key: 'big-number-calc', label: 'Big Number Calculator', category: 'Education & Mathematics', description: 'Arbitrary precision integer math' },
    { key: 'z-table', label: 'Z-Table / T-Table Generator', category: 'Education & Mathematics', description: 'Standard normal & Student t distribution tables' },
    { key: 'dice-roller', label: 'Dice Roller', category: 'Education & Mathematics', description: 'Roll dice with statistics' },
    { key: 'coin-flipper', label: 'Coin Flipper', category: 'Education & Mathematics', description: 'Flip coins with probability stats' },
    { key: 'polynomial-calc', label: 'Polynomial Calculator', category: 'Education & Mathematics', description: 'Add, multiply, divide, evaluate polynomials' },
    { key: 'geometry-2d', label: 'Geometry 2D Calculator', category: 'Education & Mathematics', description: 'Area & perimeter of 2D shapes' },
    { key: 'pascals-triangle', label: 'Pascal\'s Triangle Generator', category: 'Education & Mathematics', description: 'Generate Pascal\'s triangle with patterns' },
    { key: 'continued-fraction', label: 'Continued Fraction Converter', category: 'Education & Mathematics', description: 'Decimal ↔ continued fractions, sqrt expansions' },
    { key: 'crt-solver', label: 'Chinese Remainder Theorem', category: 'Education & Mathematics', description: 'Solve systems of congruences' },
    { key: 'voltage-divider', label: 'Voltage Divider Calculator', category: 'Engineering', description: 'Calculate Vout, current, and power' },
    { key: 'wire-gauge', label: 'Wire Gauge (AWG) Calculator', category: 'Engineering', description: 'AWG lookup, ampacity, voltage drop' },
    { key: 'dbm-converter', label: 'dBm/dBW/Watts Converter', category: 'Engineering', description: 'RF power level converter' },
    { key: 'gear-ratio', label: 'Gear Ratio Calculator', category: 'Engineering', description: 'Two/multi-stage gears, speed/torque' },
    { key: 'beam-deflection', label: 'Beam Deflection Calculator', category: 'Engineering', description: 'Cantilever and supported beam deflection' },
    { key: 'stress-strain', label: 'Stress/Strain Calculator', category: 'Engineering', description: 'Material stress, strain, Young\'s modulus' },
    { key: 'heat-transfer', label: 'Heat Transfer Calculator', category: 'Engineering', description: 'Conduction, convection, radiation' },
    { key: 'half-life', label: 'Half-Life Calculator', category: 'Physics', description: 'Radioactive decay calculator' },
    { key: 'sp-resistor', label: 'Series/Parallel Resistor', category: 'Electrical Engineering', description: 'Combine resistors in series or parallel' },
    { key: 'sp-capacitor', label: 'Series/Parallel Capacitor', category: 'Electrical Engineering', description: 'Combine capacitors in series or parallel' },
    { key: 'sp-inductor', label: 'Series/Parallel Inductor', category: 'Electrical Engineering', description: 'Combine inductors in series or parallel' },
    { key: 'rc-rl-time', label: 'RC/RL Time Constant', category: 'Electrical Engineering', description: 'Time constant and charging curves' },
    { key: 'rlc-resonance', label: 'RLC Resonance Calculator', category: 'Electrical Engineering', description: 'Resonant frequency, Q factor, bandwidth' },
    { key: 'cap-code', label: 'Capacitor Code Decoder', category: 'Electrical Engineering', description: 'Decode 3-digit capacitor markings' },
    { key: 'smd-resistor-code', label: 'SMD Resistor Code Decoder', category: 'Electrical Engineering', description: 'Decode SMD resistor codes (3/4 digit, EIA-96)' },
    { key: '555-timer', label: '555 Timer Calculator', category: 'Electrical Engineering', description: 'Astable and monostable mode' },
    { key: 'opamp-gain', label: 'Op-Amp Gain Calculator', category: 'Electrical Engineering', description: 'Inverting, non-inverting, summing, differential' },
    { key: 'lm317', label: 'LM317 Regulator Calculator', category: 'Electrical Engineering', description: 'Adjustable voltage regulator' },
    { key: 'battery-life', label: 'Battery Life Calculator', category: 'Electrical Engineering', description: 'Battery runtime estimation' },
    { key: 'ac-rms-peak', label: 'AC RMS/Peak Converter', category: 'Electrical Engineering', description: 'Convert RMS, Peak, Pp, Avg for AC waveforms' },
    { key: 'power-factor', label: 'Power Factor Calculator', category: 'Electrical Engineering', description: 'Real, reactive, apparent power, PF correction' },
    { key: 'transformer', label: 'Transformer Calculator', category: 'Electrical Engineering', description: 'Turns ratio, voltage, current transformations' },
    { key: 'rc-filter', label: 'RC/RL Filter Calculator', category: 'Electrical Engineering', description: 'Low-pass and high-pass filter design' },

    // Design Tools
    { key: 'color-palette', label: 'Color Palette Generator', category: 'Design Tools', description: 'Generate harmonious color palettes' },
    { key: 'color-contrast', label: 'Color Contrast Checker', category: 'Design Tools', description: 'WCAG accessibility contrast checker' },
    { key: 'color-mixer', label: 'Color Mixer', category: 'Design Tools', description: 'Mix two colors in RGB, HSL, LAB' },
    { key: 'color-blindness', label: 'Color Blindness Simulator', category: 'Design Tools', description: 'Preview colors as colorblind users see them' },
    { key: 'font-scale', label: 'Font Size Scale Calculator', category: 'Design Tools', description: 'Modular type scale generator' },
    { key: 'aspect-ratio', label: 'Aspect Ratio Calculator', category: 'Design Tools', description: 'Calculate and maintain aspect ratios' },
    { key: 'css-grid-calc', label: 'CSS Grid Calculator', category: 'Design Tools', description: 'Grid column width calculator' },
    { key: 'social-media-sizer', label: 'Social Media Image Sizer', category: 'Design Tools', description: 'Image dimensions for all platforms' },
    { key: 'meta-tag-gen', label: 'Meta Tag / SEO Generator', category: 'Design Tools', description: 'Generate meta, OG, Twitter card tags' },
    { key: 'spacing-scale', label: 'Spacing Scale Generator', category: 'Design Tools', description: 'Design system spacing scales' },
    { key: 'line-height', label: 'Line Height Calculator', category: 'Design Tools', description: 'Optimal line height for typography' },
    { key: 'favicon-gen', label: 'Favicon Generator', category: 'Design Tools', description: 'Generate favicon from text/initials' },

    // Everyday Tools
    { key: 'word-counter', label: 'Word / Character Counter', category: 'Productivity & Shopping', description: 'Count words, characters, reading time' },
    { key: 'age-calculator', label: 'Age Calculator', category: 'Productivity & Shopping', description: 'Exact age, zodiac, fun facts' },
    { key: 'tip-calculator', label: 'Tip Calculator', category: 'Productivity & Shopping', description: 'Bill splitting with tip' },
    { key: 'date-difference', label: 'Date Difference Calculator', category: 'Productivity & Shopping', description: 'Duration between two dates' },
    { key: 'perpetual-calendar', label: 'Perpetual Calendar', category: 'Productivity & Shopping', description: 'Find weekdays and print 50- or 100-year charts' },
    { key: 'angle-meter', label: 'Angle Meter', category: 'Productivity & Shopping', description: 'Measure a turn or tilt from any starting position' },
    { key: 'morse-code', label: 'Morse Code Tools', category: 'Productivity & Shopping', description: 'Translate, listen to and tap Morse code' },
    { key: 'probability-calculator', label: 'Probability Calculator', category: 'Education & Mathematics', description: 'nCr, nPr, probability' },
    { key: 'statistics-calculator', label: 'Statistics Calculator', category: 'Education & Mathematics', description: 'Mean, median, mode, SD, Var' },
    { key: 'gpa-calculator', label: 'GPA / CGPA Calculator', category: 'Education & Mathematics', description: 'Weighted GPA' },
    { key: 'score-percentage', label: 'Score / Marks Percentage Calculator', category: 'Education & Mathematics', description: 'Marks to %' },
    { key: 'random-sample-generator', label: 'Random Sample Generator', category: 'Education & Mathematics', description: 'Generate random samples' },
    { key: 'graph-plotter', label: 'Graph Plotter', category: 'Education & Mathematics', description: 'Plot mathematical functions' },

    // Advanced Algebra
    { key: 'polynomial-roots', label: 'Polynomial Root Solver', category: 'Advanced Algebra', description: 'Find all roots of a polynomial' },
    { key: 'complex-calculator', label: 'Complex Number Calculator', category: 'Advanced Algebra', description: 'Arithmetic & polar conversion' },
    { key: 'inequality-solver', label: 'Inequality Solver', category: 'Advanced Algebra', description: 'Solve linear & quadratic inequalities' },
    { key: 'expression-expander', label: 'Algebraic Expander', category: 'Advanced Algebra', description: 'Expand (ax+b)^n' },
    { key: 'system-solver', label: 'System of Equations Solver', category: 'Advanced Algebra', description: 'Solve linear & nonlinear systems' },

    // Linear Algebra (Advanced)
    { key: 'matrix-inverse', label: 'Matrix Inverse Calculator', category: 'Linear Algebra (Advanced)', description: 'Calculate inverse of matrix' },
    { key: 'matrix-rank', label: 'Matrix Rank Calculator', category: 'Linear Algebra (Advanced)', description: 'Find rank of matrix' },
    { key: 'matrix-decomposition', label: 'Matrix Decomposition', category: 'Linear Algebra (Advanced)', description: 'LU, QR, SVD decompositions' },
    { key: 'eigen-calculator', label: 'Eigenvalue Calculator', category: 'Linear Algebra (Advanced)', description: 'Eigenvalues and Eigenvectors' },
    { key: 'vector-calculator', label: 'Vector Calculator', category: 'Linear Algebra (Advanced)', description: 'Projection, Gram-Schmidt' },
    { key: 'linear-visualizer', label: 'Linear Transformation Visualizer', category: 'Linear Algebra (Advanced)', description: 'Visualize 2D matrix transforms' },

    // Statistics & Probability (Advanced)
    { key: 'z-score-calculator', label: 'Z-Score Calculator', category: 'Statistics & Probability (Advanced)', description: 'Calculate Z-Score & Probabilities' },
    { key: 'hypothesis-testing', label: 'Hypothesis Testing (T-Test / Chi-Square)', category: 'Statistics & Probability (Advanced)', description: 'One/Two Sample T-Test, Goodness of Fit' },
    { key: 'regression-analysis', label: 'Regression & Correlation', category: 'Statistics & Probability (Advanced)', description: 'Linear regression line & Pearson r' },
    { key: 'probability-distributions', label: 'Distribution Calculator', category: 'Statistics & Probability (Advanced)', description: 'Normal, Binomial probabilities' },
    { key: 'bayesian-probability', label: 'Bayesian Calculator', category: 'Statistics & Probability (Advanced)', description: 'Posterior probability (Bayes Theorem)' },

    // Calculus & Analysis
    { key: 'calculus-tool', label: 'Calculus Tool', category: 'Calculus & Analysis', description: 'Derivative, Integral, Limit, Partial Diff' },
    { key: 'series-calculator', label: 'Series Calculator', category: 'Calculus & Analysis', description: 'Taylor & Maclaurin Series Expansion' },
    { key: 'fourier-visualizer', label: 'Fourier Series Visualizer', category: 'Calculus & Analysis', description: 'Visualize Fourier Approximations' },

    // Geometry (Advanced)
    { key: 'geometry-3d', label: '3D Geometry Calculator', category: 'Geometry (Advanced)', description: '3D Distance, Midpoint' },
    { key: 'geometry-coordinate', label: 'Coordinate Geometry Solver', category: 'Geometry (Advanced)', description: 'Line, Circle, Parabola eq' },
    { key: 'triangle-solver', label: 'Triangle Solver', category: 'Geometry (Advanced)', description: 'SSS, SAS, ASA, Law of Sines/Cosines' },
    { key: 'vector-operations', label: 'Vector Operations', category: 'Geometry (Advanced)', description: 'Cross/Dot Product, Angle' },

    // Number Theory
    { key: 'number-theory', label: 'Number Theory Calculator', category: 'Number Theory', description: 'Primes, GCD, Mod, CRT' },
    { key: 'sequence-generator', label: 'Sequence Generator', category: 'Number Theory', description: 'Fibonacci, Collatz, Primes' },

    // Discrete Math & Logic
    { key: 'set-operations', label: 'Set Operations Calculator', category: 'Discrete Math & Logic', description: 'Union, Intersection, Power Set' },
    { key: 'truth-table', label: 'Truth Table Generator', category: 'Discrete Math & Logic', description: 'Boolean expression tables' },
    { key: 'logic-gate', label: 'Logic Gate Simulator', category: 'Discrete Math & Logic', description: 'AND, OR, XOR, NAND, etc.' },
    { key: 'graph-theory', label: 'Graph Theory Calculator', category: 'Discrete Math & Logic', description: 'Adjacency Matrix, Degrees' },

    // Numerical Methods
    { key: 'root-finding', label: 'Root Finding Calculator', category: 'Numerical Methods', description: 'Newton-Raphson, Bisection, Secant' },
    { key: 'numerical-integration', label: 'Numerical Integration', category: 'Numerical Methods', description: 'Trapezoidal, Simpson, Midpoint' },
    { key: 'interpolation', label: 'Interpolation Calculator', category: 'Numerical Methods', description: 'Lagrange, Newton Divided Diff' },

    // Visualization Tools
    { key: 'function-plotter', label: 'Function Plotter (2D)', category: 'Visualization Tools', description: 'Plot y = f(x) graphs' },
    { key: 'parametric-plotter', label: 'Parametric Curve Plotter', category: 'Visualization Tools', description: 'Plot (x(t), y(t)) curves' },
    { key: 'vector-field', label: 'Vector Field Visualizer', category: 'Visualization Tools', description: 'Visualize 2D vector fields' },
    { key: 'complex-plane', label: 'Complex Plane Plotter', category: 'Visualization Tools', description: 'Complex numbers & operations' },
    { key: 'inequality-graph', label: 'Inequality Graph Tool', category: 'Visualization Tools', description: 'Shade inequality regions' },
    { key: 'complex-calculator', label: 'Complex Number Calculator', category: 'Visualization Tools', description: 'Arithmetic, polar, powers' },
    { key: 'laplace-transform', label: 'Laplace Transform Calculator', category: 'Calculus & Analysis', description: 'Common transform pairs' },

    // Chemistry
    { key: 'molar-mass', label: 'Molar Mass Calculator', category: 'Chemistry', description: 'Calculate molecular weight' },
    { key: 'stoichiometry', label: 'Stoichiometry Calculator', category: 'Chemistry', description: 'Mole/mass/particle conversions' },
    { key: 'empirical-formula', label: 'Empirical Formula Calculator', category: 'Chemistry', description: 'From percent composition' },
    { key: 'yield-calculator', label: 'Yield Calculator', category: 'Chemistry', description: 'Theoretical & percent yield' },
    { key: 'reaction-balancer', label: 'Reaction Balancer', category: 'Chemistry', description: 'Balance chemical equations' },
    { key: 'concentration-calc', label: 'Concentration Calculator', category: 'Chemistry', description: 'Molarity, Molality, Dilution' },
    { key: 'ph-calculator', label: 'pH Calculator', category: 'Chemistry', description: 'pH, pOH, [H+], [OH-]' },
    { key: 'buffer-calculator', label: 'Buffer Calculator', category: 'Chemistry', description: 'Henderson-Hasselbalch' },
    { key: 'titration-calculator', label: 'Titration Calculator', category: 'Chemistry', description: 'Acid-base titrations' },
    { key: 'gas-law', label: 'Gas Law Calculator', category: 'Chemistry', description: 'Ideal Gas, Combined, Dalton' },
    { key: 'thermodynamics', label: 'Thermodynamics Calculator', category: 'Chemistry', description: 'Gibbs, Heat, Hess Law' },
    { key: 'electrochemistry', label: 'Electrochemistry Calculator', category: 'Chemistry', description: 'Nernst, Cell Potential, Faraday' },
    { key: 'redox-balancer', label: 'Redox Reaction Balancer', category: 'Chemistry', description: 'Balance redox reactions' },
    { key: 'organic-chemistry', label: 'Organic Chemistry', category: 'Chemistry', description: 'DBE, Functional Groups, Reactions' },
    { key: 'kinetics', label: 'Chemical Kinetics', category: 'Chemistry', description: 'Rate Laws, Orders, Arrhenius' },
    { key: 'atomic', label: 'Atomic Structure', category: 'Chemistry', description: 'Config, Orbitals, Quantum #, Zeff' },
    { key: 'spectrophotometry', label: 'Spectrophotometry', category: 'Chemistry', description: 'Beer-Lambert, Calibration Curves' },
    { key: 'physical-chemistry', label: 'Physical Chemistry', category: 'Chemistry', description: 'Colligative, Osmotic, Partition' },
    { key: 'molecular-visualizer', label: 'Molecular Visualizer', category: 'Chemistry', description: 'VSEPR, Lewis, Hybridization' },
    { key: 'iupac-generator', label: 'IUPAC Name Generator', category: 'Chemistry', description: 'Organic compound naming' },

    // Physics
    { key: 'mechanics', label: 'Mechanics Calculator', category: 'Physics', description: 'Kinematics, Forces, Energy' },
    { key: 'rotational-mechanics', label: 'Rotational & Oscillations', category: 'Physics', description: 'Torque, SHM, Pendulum' },
    { key: 'physics-thermo', label: 'Thermodynamics', category: 'Physics', description: 'Heat, Expansion, Carnot' },
    { key: 'electromagnetism', label: 'Electromagnetism', category: 'Physics', description: 'Circuits, Capacitors, Magnetism' },
    { key: 'modern-physics', label: 'Modern Physics', category: 'Physics', description: 'Quantum, Relativity, Nuclear' },
    { key: 'fluid-mechanics', label: 'Fluid Mechanics', category: 'Physics', description: 'Pressure, Buoyancy, Bernoulli' },
    { key: 'gravitation', label: 'Gravitation & Orbits', category: 'Physics', description: 'Gravity, Escape Velocity, Kepler' },
    { key: 'waves-optics', label: 'Waves & Optics', category: 'Physics', description: 'Sound, Doppler, Lenses, Interference' },
    { key: 'physics-visualizer', label: 'Physics Simulations', category: 'Physics', description: 'Projectile, SHM, Vectors, Optics' },

    // Biology Calculators
    { key: 'genetics', label: 'Genetics & DNA', category: 'Biology', description: 'Punnett, Hardy-Weinberg, Transcription' },
    { key: 'molecular-biology', label: 'Molecular Biology', category: 'Biology', description: 'PCR Tm, DNA Concentration, MW' },
    { key: 'cell-biology', label: 'Cell Biology', category: 'Biology', description: 'Growth, SA:V Ratio, Osmosis, Diffusion' },
    { key: 'biochemistry', label: 'Biochemistry', category: 'Biology', description: 'Enzyme Kinetics, Buffer pH, Protein Extinction' },
    { key: 'health', label: 'Human Physiology', category: 'Health & Physiology', description: 'BMI, BMR, Heart Rate, Body Fat' },
    { key: 'microbiology', label: 'Microbiology', category: 'Health & Physiology', description: 'Bacterial Growth, CFU, Serial Dilution' },

    // Ecology & Population
    { key: 'ecology', label: 'Ecology & Population', category: 'Ecology & Population', description: 'Log. Growth, Diversity, Mark-Recapture' },
    { key: 'lab-calc', label: 'Lab Tools', category: 'General Science', description: 'Molarity, Dilution, Centrifuge' },
    { key: 'evolution', label: 'Evolutionary Genetics', category: 'Biology', description: 'Selection, Drift, Inbreeding' },
    { key: 'bioinformatics', label: 'Bioinformatics (Lite)', category: 'Computational Biology', description: 'FASTA, ORF Finder, Alignment, Phylogeny' },
    { key: 'plant-phys', label: 'Plant Physiology', category: 'Biology', description: 'Water Potential, Photosynthesis, Growth RGR/NAR' },
    { key: 'repro', label: 'Reproductive Biology', category: 'Health & Physiology', description: 'Cycle, Pregnancy, Gametes' },
    { key: 'biotech', label: 'Biotech & Immuno', category: 'Biotechnology', description: 'PCR, Cloning, Gel, Dilution' },
    { key: 'taxonomy', label: 'Taxonomy & Classif.', category: 'Biology', description: 'Ranks, Kingdoms, Common Organisms' },
    { key: 'geography', label: 'Physical Geography', category: 'Earth Science', description: 'Lat/Lon, Time, Earth Rotation, Rivers' },
    { key: 'climate', label: 'Climatology & Weather', category: 'Earth Science', description: 'Humidity, Heat Index, Cyclones' },
    { key: 'geology', label: 'Geomorphology & Geology', category: 'Earth Science', description: 'Slope, Erosion, Quakes, Volcanoes' },
    { key: 'cartography', label: 'Cartography & Coords', category: 'Earth Science', description: 'Scale, DMS, Bearings' },
    { key: 'oceanography', label: 'Oceanography', category: 'Earth Science', description: 'Waves, Tsunami, Density, Tides' },

    // Mortgage Calculators
    { key: 'home-loan-emi', label: 'Home Loan EMI Calculator', category: 'Mortgage Calculators', description: 'Calculate home loan EMI' },
    { key: 'mortgage-affordability', label: 'Mortgage Affordability Calculator', category: 'Mortgage Calculators', description: 'How much home can you afford' },
    { key: 'property-rates', label: 'Indian Property Rates', category: 'Mortgage Calculators', description: 'Compare city benchmarks, locality rents and property listings' },
    { key: 'property-roi', label: 'Property ROI Calculator', category: 'Mortgage Calculators', description: 'ROI on rental property' },
    { key: 'rent-vs-buy', label: 'Rent vs Buy Calculator', category: 'Mortgage Calculators', description: 'Compare renting vs buying' },

    // Business Calculators
    { key: 'roi-calculator', label: 'ROI Calculator', category: 'Business Calculators', description: 'Return on Investment' },
    { key: 'profit-margin', label: 'Profit Margin Calculator', category: 'Business Calculators', description: 'Calculate profit margins' },
    { key: 'break-even', label: 'Break-Even Calculator', category: 'Business Calculators', description: 'Break-even point analysis' },
    { key: 'discount-calculator', label: 'Discount Calculator', category: 'Business Calculators', description: 'Discounted price' },
    { key: 'pricing-calculator', label: 'Pricing Calculator', category: 'Business Calculators', description: 'Target price for margin' },
    { key: 'inventory-turnover', label: 'Inventory Turnover Calculator', category: 'Business Calculators', description: 'COGS and avg inventory' },
    { key: 'markup-calculator', label: 'Markup Calculator', category: 'Business Calculators', description: 'Markup from cost' },
    { key: 'tax-inclusive-pricing', label: 'Tax-Inclusive Pricing Calculator', category: 'Business Calculators', description: 'Add/remove tax' },
    { key: 'multi-tier-discount', label: 'Multi-Tier Discount Calculator', category: 'Business Calculators', description: 'Stacked discounts' },
    { key: 'gmroi-calculator', label: 'GMROI Calculator', category: 'Business Calculators', description: 'Gross margin ROI' },

    // Stock / Trading Tools
    { key: 'dividend-yield', label: 'Dividend Yield Calculator', category: 'Stock / Trading', description: 'Yield from dividends' },
    { key: 'break-even-price', label: 'Break-even Price Calculator', category: 'Stock / Trading', description: 'Break-even entry' },
    { key: 'risk-reward', label: 'Risk Reward Ratio Calculator', category: 'Stock / Trading', description: 'Risk vs reward' },
    { key: 'position-size', label: 'Position Size Calculator', category: 'Stock / Trading', description: 'Size trades by risk' },
    { key: 'options-profit', label: 'Options Profit Calculator', category: 'Stock / Trading', description: 'Call/put profit' },
    { key: 'futures-profit', label: 'Futures Profit Calculator', category: 'Stock / Trading', description: 'Futures P&L' },

    // Advanced/Planning Calculators
    { key: 'cagr-calculator', label: 'CAGR Calculator', category: 'Advanced Calculators', description: 'Compound annual growth rate' },
    { key: 'xirr-calculator', label: 'XIRR Calculator', category: 'Advanced Calculators', description: 'IRR for irregular cash flows' },
    { key: 'capital-gains', label: 'Capital Gains Calculator', category: 'Advanced Calculators', description: 'Estimate capital gains tax' },
    { key: 'rental-yield', label: 'Rental Yield Calculator', category: 'Advanced Calculators', description: 'Rental yield analysis' },
    { key: 'net-worth', label: 'Net Worth Calculator', category: 'Advanced Calculators', description: 'Assets vs liabilities' },
    { key: 'emergency-fund', label: 'Emergency Fund Calculator', category: 'Advanced Calculators', description: 'Runway and target fund' },
    { key: 'fire-calculator', label: 'FIRE Calculator', category: 'Advanced Calculators', description: 'Financial independence target' },
    { key: 'stock-return', label: 'Stock Return Calculator', category: 'Advanced Calculators', description: 'Total return over time' },
    { key: 'loan-comparison', label: 'Loan Comparison Calculator', category: 'Advanced Calculators', description: 'Compare multiple loans' },
    { key: 'salary-take-home', label: 'Salary Take Home Calculator', category: 'Advanced Calculators', description: 'Net salary after deductions' },
    { key: 'salary-increment', label: 'Salary Increment Tracker', category: 'Advanced Calculators', description: 'Track salary growth across jobs' },

    // Savings Calculators
    { key: 'savings-goal', label: 'Savings Goal Calculator', category: 'Savings Calculators', description: 'Plan to reach savings goal' },
    { key: 'compound-interest', label: 'Compound Interest Calculator', category: 'Savings Calculators', description: 'Calculate compound interest' },
    { key: 'simple-interest', label: 'Simple Interest Calculator', category: 'Savings Calculators', description: 'Calculate simple interest' },
    { key: 'future-value', label: 'Future Value Calculator', category: 'Savings Calculators', description: 'Project a future amount' },
    { key: 'present-value', label: 'Present Value Calculator', category: 'Savings Calculators', description: 'Discount a future amount' },
    { key: 'inflation-impact', label: 'Inflation Impact Calculator', category: 'Savings Calculators', description: 'Inflation adjusted value' },
    { key: 'rule-of-72', label: 'Rule of 72 Calculator', category: 'Savings Calculators', description: 'Time to double at a rate' },
    { key: 'irr-calculator', label: 'IRR Calculator', category: 'Savings Calculators', description: 'Internal rate of return' },
    { key: 'savings-account-interest', label: 'Savings Account Interest Calculator', category: 'Savings Calculators', description: 'Interest on savings balance' },
    { key: 'senior-citizen-savings', label: 'Senior Citizen Savings Scheme Calculator', category: 'Savings Calculators', description: 'Estimate SCSS returns' },
    { key: 'post-office-savings', label: 'Post Office Savings Calculator', category: 'Savings Calculators', description: 'Estimate post office savings returns' },
    { key: 'recurring-savings-goal', label: 'Recurring Savings Goal Calculator', category: 'Savings Calculators', description: 'Monthly savings for a goal' },
    { key: 'sukanya-samriddhi', label: 'Sukanya Samriddhi Calculator', category: 'Savings Calculators', description: 'SSY deposit growth' },

    // Insurance Calculators
    { key: 'life-insurance', label: 'Life Insurance Calculator', category: 'Insurance Calculators', description: 'Coverage amount needed' },
    { key: 'health-insurance', label: 'Health Insurance Calculator', category: 'Insurance Calculators', description: 'Health coverage needed' },

    // Photo Editing Tools
    { key: 'photo-editor', label: 'Photo Editor', category: 'Photo Editing Tools', description: 'Crop, resize, rotate, filters & adjustments' },
    { key: 'document-scanner', label: 'Document Scanner', category: 'Photo Editing Tools', description: 'Scan with your camera and save as a PDF' },

    // Security & Privacy
    { key: 'aes-encryptor', label: 'AES Encryptor (Offline)', category: 'Security & Privacy', description: 'Encrypt text securely in browser' },

    // Audio & Music
    { key: 'audio-tools', label: 'Audio Tools', category: 'Audio & Music', description: 'Tone Generator & BPM Tapper' },
    { key: 'audio-visualizer', label: 'Audio Visualizer', category: 'Audio & Music', description: 'Real-time spectrum analyzer' },
    { key: 'piano-keyboard', label: 'Virtual Piano', category: 'Audio & Music', description: 'Play piano in your browser' },

    // Electronics & Engineering
    { key: 'resistor-colors', label: 'Resistor Color Code', category: 'Electronics & Engineering', description: 'Calculate resistance from bands' },

    // Productivity & Shopping
    { key: 'price-comparator', label: 'Price Per Unit Comparator', category: 'Productivity & Shopping', description: 'Find best value items' },
    { key: 'pomodoro-timer', label: 'Pomodoro Timer', category: 'Productivity & Shopping', description: 'Focus timer technique' },
    { key: 'qrcode-generator', label: 'QR Code Generator', category: 'Productivity & Shopping', description: 'Create QR codes' },

    // File Utilities
    { key: 'batch-renamer', label: 'Batch File Renamer', category: 'File Utilities', description: 'Generate rename scripts' },
    { key: 'duplicate-file-finder', label: 'Duplicate File Finder', category: 'File Utilities', description: 'Find files with identical contents' },
    { key: 'pdf-tools', label: 'PDF Merge & Split', category: 'File Utilities', description: 'Merge or extract PDF pages' },
    { key: 'pdf-redactor', label: 'PDF Redactor', category: 'File Utilities', description: 'Cover sensitive areas and save a redacted PDF' },
    { key: 'pdf-version-compare', label: 'PDF Version Compare', category: 'File Utilities', description: 'Compare PDFs and highlight changed pages' },

    // Photo Editing Tools (Expanded)
    { key: 'metadata-remover', label: 'Exif Metadata Remover', category: 'Photo Editing Tools', description: 'Strip hidden data from images' },
    { key: 'watermark-tool', label: 'Watermark Tool', category: 'Photo Editing Tools', description: 'Add protective text to images' },

    // Developer Tools
    { key: 'diff-checker', label: 'Text Diff Checker', category: 'Developer Tools', description: 'Compare text differences' },

    // Video Tools
    { key: 'video-extractor', label: 'Frame Extractor', category: 'Video Tools', description: 'Save images from video' },
    { key: 'video-calculators', label: 'Video Calculators', category: 'Video Tools', description: 'Bitrate, FPS, Aspect Ratio' },
    { key: 'subtitle-shifter', label: 'Subtitle Shifter', category: 'Video Tools', description: 'Sync SRT/VTT files' },
    { key: 'cinematography-tools', label: 'Cinematography Suite', category: 'Video Tools', description: 'Shot list, Lighting, 180 Rule' },
    { key: 'screen-recorder', label: 'Screen Recorder', category: 'Video Tools', description: 'Record a screen, window, or tab' },
    { key: 'video-editor', label: 'Video Editor', category: 'Video Editor', description: 'Trim, change speed and extract audio' },
  ];

  // Organize financial calculators by category
  const organizeFinancialByCategory = () => {
    const categories = {};
    financialCalculators.forEach((calc) => {
      if (!categories[calc.category]) {
        categories[calc.category] = [];
      }
      categories[calc.category].push(calc);
    });
    return Object.entries(categories);
  };

  const categorizedFinancial = organizeFinancialByCategory();

  // --- Domain-based filtering ---
  const financeDomainCategories = new Set([
    'Loan Calculators', 'Investment Calculators', 'Retirement Planning',
    'Goal-Based Planning', 'Mortgage Calculators', 'Business Calculators',
    'Stock / Trading', 'Advanced Calculators', 'Savings Calculators',
    'Insurance Calculators', 'Tax Calculators'
  ]);

  const scienceDomainCategories = new Set([
    'Chemistry', 'Physics', 'Biology', 'Health & Physiology',
    'Ecology & Population', 'General Science', 'Computational Biology',
    'Biotechnology', 'Earth Science'
  ]);

  const mathDomainCategories = new Set([
    'Education & Mathematics', 'Advanced Algebra', 'Linear Algebra (Advanced)',
    'Statistics & Probability (Advanced)', 'Calculus & Analysis',
    'Geometry (Advanced)', 'Number Theory', 'Discrete Math & Logic',
    'Numerical Methods', 'Visualization Tools'
  ]);

  const devDomainCategories = new Set([
    'Developer / IT Tools', 'Debugging / Testing Tools',
    'Developer Math Tools', 'Text & Document Tools', 'CSS / Design Tools',
    'Developer Tools'
  ]);

  const healthDomainCategories = new Set([
    'Health Calculators'
  ]);

  const mediaDomainCategories = new Set([
    'Photo Editing Tools', 'Video Tools', 'Video Editor', 'Audio & Music'
  ]);

  const utilityDomainCategories = new Set([
    'Energy & Utility Tools', 'Personal & Productivity', 'Productivity & Shopping',
    'File Utilities', 'Security & Privacy', 'Electronics & Engineering'
  ]);

  const filterByDomain = (domainSet) => {
    const categories = {};
    financialCalculators
      .filter(calc => domainSet.has(calc.category))
      .forEach(calc => {
        if (!categories[calc.category]) categories[calc.category] = [];
        categories[calc.category].push(calc);
      });
    return Object.entries(categories);
  };

  const categorizedFinance = filterByDomain(financeDomainCategories);
  const categorizedScience = filterByDomain(scienceDomainCategories);
  const categorizedMath = filterByDomain(mathDomainCategories);
  const categorizedDev = filterByDomain(devDomainCategories);
  const categorizedHealth = filterByDomain(healthDomainCategories);
  const categorizedMedia = filterByDomain(mediaDomainCategories);
  const categorizedUtility = filterByDomain(utilityDomainCategories);

  // Get all available conversion options
  const allConversions = Object.entries(conversionMap).map(([key, value]) => ({
    key,
    ...value
  }));

  // Organize conversions by categories
  const organizeConversionsByCategory = () => {
    const newDocumentGroups = { DOCX: 'WORD', ODT: 'ODT', ODS: 'ODS', PPTX: 'POWERPOINT', XML: 'XML', YAML: 'YAML' };
    const additionalGroups = Object.values(newDocumentGroups).flatMap((format) => [`FROM ${format}`, `TO ${format}`]);
    const categoryOrder = [
      ...additionalGroups,
      'TO PDF',
      'FROM PDF',
      'FROM TXT',
      'TO TXT',
      'FROM HTML',
      'TO HTML',
      'FROM MARKDOWN',
      'TO MARKDOWN',
      'FROM CSV',
      'TO CSV',
      'FROM JSON',
      'TO JSON',
      'FROM EXCEL',
      'TO EXCEL'
    ];

    const categories = {
      ...Object.fromEntries(additionalGroups.map((group) => [group, []])),
      'TO PDF': [],
      'FROM PDF': [],
      'FROM TXT': [],
      'TO TXT': [],
      'FROM HTML': [],
      'TO HTML': [],
      'FROM MARKDOWN': [],
      'TO MARKDOWN': [],
      'FROM CSV': [],
      'TO CSV': [],
      'FROM JSON': [],
      'TO JSON': [],
      'FROM EXCEL': [],
      'TO EXCEL': []
    };

    allConversions.forEach((conv) => {
      const fromType = conv.fromType.toUpperCase();
      const toType = conv.toType.toUpperCase();

      if (newDocumentGroups[fromType]) categories[`FROM ${newDocumentGroups[fromType]}`].push(conv);
      if (newDocumentGroups[toType]) categories[`TO ${newDocumentGroups[toType]}`].push(conv);

      // TO PDF
      if (toType === 'PDF') {
        categories['TO PDF'].push(conv);
      }
      // FROM PDF
      if (fromType === 'PDF') {
        categories['FROM PDF'].push(conv);
      }
      // FROM TXT
      if (fromType === 'TXT') {
        categories['FROM TXT'].push(conv);
      }
      // TO TXT
      if (toType === 'TXT') {
        categories['TO TXT'].push(conv);
      }
      // FROM HTML
      if (fromType === 'HTML') {
        categories['FROM HTML'].push(conv);
      }
      // TO HTML
      if (toType === 'HTML') {
        categories['TO HTML'].push(conv);
      }
      // FROM MARKDOWN
      if (fromType === 'MD') {
        categories['FROM MARKDOWN'].push(conv);
      }
      // TO MARKDOWN
      if (toType === 'MD') {
        categories['TO MARKDOWN'].push(conv);
      }
      // FROM CSV
      if (fromType === 'CSV') {
        categories['FROM CSV'].push(conv);
      }
      // TO CSV
      if (toType === 'CSV') {
        categories['TO CSV'].push(conv);
      }
      // FROM JSON
      if (fromType === 'JSON') {
        categories['FROM JSON'].push(conv);
      }
      // TO JSON
      if (toType === 'JSON') {
        categories['TO JSON'].push(conv);
      }
      // FROM EXCEL
      if (fromType === 'XLSX' || fromType === 'XLS') {
        categories['FROM EXCEL'].push(conv);
      }
      // TO EXCEL
      if (toType === 'XLSX' || toType === 'XLS') {
        categories['TO EXCEL'].push(conv);
      }
    });

    // Return categories in specific order, removing empty ones
    return categoryOrder
      .map(cat => [cat, categories[cat]])
      .filter(([_, convs]) => convs.length > 0);
  };

  const categorizedConversions = organizeConversionsByCategory();

  const textDocConversions = allConversions.filter((conv) => {
    const from = conv.fromType.toLowerCase();
    const to = conv.toType.toLowerCase();
    const textTypes = new Set(['txt', 'html', 'md', 'pdf', 'docx', 'odt', 'pptx']);
    return textTypes.has(from) || textTypes.has(to);
  });

  const dataConversions = allConversions.filter((conv) => {
    const from = conv.fromType.toLowerCase();
    const to = conv.toType.toLowerCase();
    const dataTypes = new Set(['csv', 'json', 'xlsx', 'xls', 'ods', 'xml', 'yaml']);
    return dataTypes.has(from) || dataTypes.has(to);
  });

  const navSections = [
    { key: 'documents', label: 'Documents', groups: categorizedConversions },
    { key: 'images', label: 'Images', groups: categorizedImages },
    { key: 'units', label: 'Units', groups: categorizedUnits },
    { key: 'finance', label: 'Finance', groups: categorizedFinance },
    { key: 'science', label: 'Science', groups: categorizedScience },
    { key: 'math', label: 'Math', groups: categorizedMath },
    { key: 'developer', label: 'Developer', groups: categorizedDev },
    { key: 'health', label: 'Health', groups: categorizedHealth },
    { key: 'media', label: 'Media', groups: categorizedMedia },
    { key: 'utilities', label: 'Utilities', groups: categorizedUtility }
  ];

  // Create unified categories for mobile selector (combines all tools)
  const getAllUnifiedCategories = () => {
    const unified = [];

    // Add Document Conversions with section header
    categorizedConversions.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Image Conversions
    categorizedImages.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Unit Conversions
    categorizedUnits.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Finance
    categorizedFinance.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Science
    categorizedScience.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Math
    categorizedMath.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Developer
    categorizedDev.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Health
    categorizedHealth.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Media
    categorizedMedia.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    // Add Utilities
    categorizedUtility.forEach(([category, tools]) => {
      unified.push([`${category}`, tools]);
    });

    return unified;
  };

  const unifiedCategories = getAllUnifiedCategories();

  // Create flat list of all tools for search
  const allTools = [
    ...allConversions.map(t => ({ ...t, type: 'document' })),
    ...imageConversions.map(t => ({ ...t, type: 'image' })),
    ...unitConversions.map(t => ({ ...t, type: 'unit' })),
    ...financialCalculators.map(t => ({ ...t, type: 'tool' }))
  ];

  // Filter tools based on search query
  const filteredTools = searchQuery.trim()
    ? (() => {
      const q = searchQuery.toLowerCase().trim();
      const words = q.split(/\s+/);

      return allTools
        .map(tool => {
          const label = tool.label.toLowerCase();
          const desc = (tool.description || '').toLowerCase();
          const cat = (tool.category || '').toLowerCase();
          const key = tool.key.toLowerCase().replace(/-/g, ' ');

          let score = 0;

          // Exact label match — highest priority
          if (label === q) score += 100;
          // Label starts with query
          else if (label.startsWith(q)) score += 80;
          // Label contains query
          else if (label.includes(q)) score += 60;
          // Key contains query
          if (key.includes(q)) score += 40;
          // Description contains query
          if (desc.includes(q)) score += 30;
          // Category contains query
          if (cat.includes(q)) score += 20;

          // Word-by-word matching (fuzzy)
          words.forEach(word => {
            if (word.length < 2) return;
            if (label.includes(word)) score += 15;
            if (desc.includes(word)) score += 8;
            if (cat.includes(word)) score += 5;
            if (key.includes(word)) score += 10;
          });

          return { ...tool, score };
        })
        .filter(tool => tool.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);
    })()
    : [];

  // Prevent body scroll when dropdown is open
  useEffect(() => {
    if (showSearchResults && searchQuery.trim()) {
      document.body.classList.add('dropdown-open');
    } else {
      document.body.classList.remove('dropdown-open');
    }

    return () => {
      document.body.classList.remove('dropdown-open');
    };
  }, [showSearchResults, searchQuery]);

  const buildToolUrl = (toolKey) => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.set('tool', toolKey);
    return `${url.pathname}${url.search}${url.hash}`;
  };

  const syncToolParam = (toolKey) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tool', toolKey);
    window.history.pushState({ tool: toolKey }, '', url);
  };

  const handleToolSelect = (toolKey, options = {}) => {
    const { updateUrl = true, recording = null } = options;
    setSelectedConversion(toolKey);
    setVideoEditorInput(recording);
    setSearchQuery('');
    setShowSearchResults(false);
    setSelectedFile(null);
    setInputPreview(null);
    setOutputPreview(null);
    setConvertedBlob(null);
    setEditedFileContent(null);
    setHtmlInput('');
    setShowHtmlInput(false);
    setMessage('');
    setTargetSizeKB(100);
    if (updateUrl) {
      syncToolParam(toolKey);
    }
  };

  const handleConversionSelect = (e) => {
    const conversionKey = e.target.value;
    setSelectedConversion(conversionKey);
    setSelectedFile(null);
    setInputPreview(null);
    setOutputPreview(null);
    setConvertedBlob(null);
    setMessage('');
    setTargetSizeKB(100);
    syncToolParam(conversionKey);
    // Clear file input
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toolFromUrl = params.get('tool');
    if (toolFromUrl && allTools.some((tool) => tool.key === toolFromUrl)) {
      handleToolSelect(toolFromUrl, { updateUrl: false });
    }

    // Listen for browser back/forward navigation
    const handlePopState = () => {
      const p = new URLSearchParams(window.location.search);
      const tool = p.get('tool');
      if (tool && allTools.some((t) => t.key === tool)) {
        handleToolSelect(tool, { updateUrl: false });
      } else {
        // No tool in URL — go to home
        setSelectedConversion(null);
        setActiveWelcomeSection(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadConversionFile = async (file, isSample = false) => {
    if (file) {
      setSelectedFile(file);
      setIsSampleFile(isSample);
      setSvgSize({ width: '', height: '' });
      setOutputPreview(null);
      setConvertedBlob(null);
      setEditedFileContent(null); // Clear any previous edits
      setMessage('Generating preview...');

      // Generate input preview
      try {
        const conversion = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
        const fileType = conversion?.fromType || getFileTypeFromFile(file);
        const preview = await generatePreview(file, fileType);

        // For HTML -> TXT, show raw HTML source in input (not rendered HTML).
        if (selectedConversion === 'html-txt') {
          const rawHtml = await file.text();
          setInputPreview({
            type: 'text',
            content: rawHtml,
            title: 'HTML Source Preview'
          });
        } else {
          setInputPreview(preview);
        }
        setMessage('');
      } catch (error) {
        console.error('Preview error:', error);
        setInputPreview(null);
        setMessage('');
      }
    }
  };

  const getFileTypeFromFile = (file) => {
    const mimeToType = {
      'text/plain': 'txt',
      'text/html': 'html',
      'text/markdown': 'md',
      'text/csv': 'csv',
      'application/json': 'json',
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/vnd.ms-excel': 'xls',
      'image/png': 'png',
      'image/jpeg': 'jpeg',
      'image/webp': 'webp',
      'image/gif': 'gif'
    };
    if (file.type && mimeToType[file.type]) return mimeToType[file.type];

    const name = file.name || '';
    const ext = name.split('.').pop()?.toLowerCase();
    return ext || '';
  };

  const handleEditSave = async (editedContent, fileType) => {
    console.log('handleEditSave called with:', { fileType, contentLength: editedContent?.length });

    // Store the edited content
    setEditedFileContent({ content: editedContent, type: fileType });

    // Clear output preview since input changed
    setOutputPreview(null);
    setConvertedBlob(null);

    // Regenerate preview with edited content
    try {
      const tempFile = await createFileFromEditedContent({ content: editedContent, type: fileType });
      console.log('Created temp file:', tempFile);

      // Map preview type to file extension for generatePreview
      const fileExtensionMap = {
        'text': 'txt',
        'json': 'json',
        'html': 'html',
        'markdown': 'md',
        'csv': 'csv',
        'excel': 'xlsx'
      };
      const fileExtension = fileExtensionMap[fileType] || fileType;

      const preview = await generatePreview(tempFile, fileExtension);
      console.log('Generated preview:', preview);

      setInputPreview(preview);
      setMessage('Changes saved! Preview updated. Click "Convert & Preview" to see the output.');
    } catch (error) {
      console.error('Error updating preview:', error);
      setMessage('Changes saved! Click "Convert & Preview" to process the edited content.');
    }
  };

  const handleConvert = async () => {
    // File conversions (documents and images)
    if (!selectedFile || !selectedConversion) {
      setMessage('Please select a conversion type and upload a file.');
      return;
    }

    // Validate file type matches expected input
    const convInfo = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
    if (convInfo && convInfo.fromType && convInfo.fromType !== 'image') {
      const expectedType = convInfo.fromType;
      const fileExt = selectedFile.name.split('.').pop()?.toLowerCase();
      const fileMime = selectedFile.type?.toLowerCase() || '';
      // Excel formats (.xls, .xlsx) are interchangeable
      const excelExts = ['xls', 'xlsx'];
      const isExcelExpected = excelExts.includes(expectedType);
      const isExcelFile = excelExts.includes(fileExt) || fileMime.includes('spreadsheet') || fileMime.includes('excel');
      if (isExcelExpected) {
        if (!isExcelFile) {
          setMessage(`Wrong file type. Expected Excel file but got .${fileExt}`);
          return;
        }
      } else if (!fileMime.includes(expectedType) && fileExt !== expectedType
        && !(expectedType === 'yaml' && fileExt === 'yml')
        && !(expectedType === 'heic' && fileExt === 'heif')
        && !(expectedType === 'tiff' && fileExt === 'tif')
        && !(expectedType === 'md' && fileExt === 'markdown')) {
        setMessage(`Wrong file type. Expected ${expectedType.toUpperCase()} file but got .${fileExt}`);
        return;
      }
    }

    setIsConverting(true);
    const isHtmlToPdf = selectedConversion === 'html-pdf';
    setMessage(isHtmlToPdf ? 'Converting to PDF (high quality, may take a few seconds)...' : 'Converting...');

    try {
      let fileToConvert = selectedFile;

      // If user edited the content, create a new file from edited content
      if (editedFileContent) {
        console.log('Using edited content for conversion:', editedFileContent);
        fileToConvert = await createFileFromEditedContent(editedFileContent);
      } else {
        console.log('Using original file for conversion');
      }

      // Use converter with preview (check both document and image converters)
      const converter = convertersWithPreview[selectedConversion] || imageConvertersWithPreview[selectedConversion];

      if (!converter) {
        throw new Error('Converter not found for this conversion type');
      }

      // Check if conversion supports quality or target size parameters
      const conversionInfo = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
      const supportsQuality = conversionInfo?.hasQuality === true;
      const supportsTargetSize = conversionInfo?.hasTargetSize === true;

      // Call converter with or without quality
      let options;
      if (supportsQuality) options = quality;
      if (supportsTargetSize) options = targetSizeKB;
      if (selectedConversion === 'svg-png') {
        options = Object.fromEntries(Object.entries(svgSize).filter(([, value]) => value !== '').map(([side, value]) => {
          const pixels = Number(value);
          if (!Number.isInteger(pixels) || pixels < 1 || pixels > 16384) throw new Error('Enter a whole number from 1 to 16,384 for each side.');
          return [side, pixels];
        }));
      }
      const result = await converter(fileToConvert, options);

      // Store the converted blob
      setConvertedBlob(result);

      // Generate output preview (now async for Excel support)
      const preview = await generateOutputPreview(result.content, result.previewType || result.outputType);
      setOutputPreview(preview);

      setMessage('Conversion successful! Preview and download below.');
    } catch (error) {
      console.error('Conversion error:', error);
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsConverting(false);
    }
  };

  const createFileFromEditedContent = async (editedData) => {
    const { content, type } = editedData;

    if (type === 'csv' || type === 'excel') {
      // Convert table data back to CSV string
      const csvString = Papa.unparse(content);
      const blob = new Blob([csvString], { type: 'text/csv' });
      return new File([blob], 'edited.csv', { type: 'text/csv' });
    } else {
      // For text formats, create a text file
      const mimeTypes = {
        'text': 'text/plain',
        'json': 'application/json',
        'html': 'text/html',
        'markdown': 'text/markdown'
      };
      const mimeType = mimeTypes[type] || 'text/plain';
      const extension = type === 'markdown' ? 'md' : type === 'text' ? 'txt' : type;
      const blob = new Blob([content], { type: mimeType });
      return new File([blob], `edited.${extension}`, { type: mimeType });
    }
  };

  const handleDownloadConverted = () => {
    if (convertedBlob) {
      downloadFile(convertedBlob.blob, convertedBlob.filename);
    }
  };

  const handlePrintHtml = () => {
    if (!outputPreview || outputPreview.type !== 'html') return;
    const content = outputPreview.content || '';
    const isFullDoc = /<html[\s>]/i.test(content);
    const htmlDoc = isFullDoc
      ? content
      : `<!doctype html><html><head><meta charset="utf-8"></head><body>${content}</body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      setMessage('Unable to access print frame. Please try again.');
      document.body.removeChild(iframe);
      return;
    }

    iframeDoc.open();
    iframeDoc.write(htmlDoc);
    iframeDoc.close();

    const handlePrint = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 500);
    };

    if (iframe.contentWindow?.document?.readyState === 'complete') {
      handlePrint();
    } else {
      iframe.onload = handlePrint;
    }
  };

  const renderQualityControlBlock = () => {
    if (!(selectedFile && selectedConversion)) return null;

    const conversionInfo = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
    const supportsQuality = conversionInfo?.hasQuality === true;
    const supportsTargetSize = conversionInfo?.hasTargetSize === true;

    if (supportsQuality) {
      return (
        <div className="quality-control-panel">
          <label className="quality-control-label">
            Quality: {Math.round(quality * 100)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
          <div className="quality-control-meta">
            <span>Lower (smaller file)</span>
            <span>Higher (better quality)</span>
          </div>
        </div>
      );
    }

    if (supportsTargetSize) {
      return (
        <div className="quality-control-panel">
          <label className="quality-control-label">
            Target Size: {targetSizeKB} KB
          </label>
          <div className="target-size-options">
            {[20, 30, 40, 50, 100, 200, 250, 500].map((size) => (
              <button
                key={size}
                type="button"
                className={`target-size-btn ${targetSizeKB === size ? 'active' : ''}`}
                onClick={() => setTargetSizeKB(size)}
              >
                {size} KB
              </button>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  const selectedConversionInfo = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
  const preservesWorkbook = ['xlsx-csv-zip', 'xlsx-ods', 'ods-xlsx'].includes(selectedConversion);
  const textPasteFormats = ['html', 'json', 'csv', 'md', 'txt', 'yaml', 'xml'];
  const supportsTextPaste = textPasteFormats.includes(selectedConversionInfo?.fromType);
  const pasteFormatLabel = selectedConversionInfo?.fromType?.toUpperCase() || 'Text';
  const handleReset = () => {
    setSelectedFile(null);
    setInputPreview(null);
    setOutputPreview(null);
    setConvertedBlob(null);
    setEditedFileContent(null);
    setMessage('');
    setTargetSizeKB(100);
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
  };

  // Get the expected file type for the selected conversion
  const getExpectedFileType = () => {
    if (!selectedConversion) return '';
    const conversion = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
    if (!conversion?.fromType) return '';
    if (conversion.fromType === 'image') return 'IMAGE';
    return conversion.fromType.toUpperCase();
  };

  const getAcceptedFileTypes = () => {
    if (!selectedConversion) return '';
    const conversion = conversionMap[selectedConversion] || imageConversionMap[selectedConversion];
    const ext = conversion.fromType;
    // Map file extensions to accept attribute values
    const acceptMap = {
      'txt': '.txt',
      'html': '.html,.htm',
      'md': '.md,.markdown',
      'csv': '.csv',
      'json': '.json',
      'yaml': '.yaml,.yml',
      'xlsx': '.xlsx,.xls',
      'xls': '.xlsx,.xls',
      'png': '.png',
      'jpeg': '.jpeg,.jpg',
      'jpg': '.jpeg,.jpg',
      'webp': '.webp',
      'heic': '.heic,.heif',
      'tiff': '.tiff,.tif',
      'gif': '.gif'
    };
    if (ext === 'image') return 'image/*';
    return acceptMap[ext] || `.${ext}`;
  };

  const getSelectedToolMeta = () => {
    if (!selectedConversion) return null;

    const doc = conversionMap[selectedConversion];
    if (doc) {
      return {
        label: doc.label,
        detail: `${doc.fromType.toUpperCase()} → ${doc.toType.toUpperCase()}`,
        type: 'Document'
      };
    }

    const img = selectedConversion === imagesToPdfTool.key ? imagesToPdfTool : imageConversionMap[selectedConversion];
    if (img) {
      return {
        label: img.label,
        detail: `${img.fromType.toUpperCase()} → ${img.toType.toUpperCase()}`,
        type: 'Image'
      };
    }

    const unit = unitConversionMap[selectedConversion];
    if (unit) {
      return {
        label: unit.label,
        detail: unit.category, // Use category (e.g., "Length") for breadcrumb subcategory
        type: 'Unit'
      };
    }

    const fin = financialCalculators.find(calc => calc.key === selectedConversion);
    if (fin) {
      let domainType = 'Financial';
      if (financeDomainCategories.has(fin.category)) domainType = 'Financial';
      else if (scienceDomainCategories.has(fin.category)) domainType = 'Science';
      else if (mathDomainCategories.has(fin.category)) domainType = 'Math';
      else if (devDomainCategories.has(fin.category)) domainType = 'Developer';
      else if (healthDomainCategories.has(fin.category)) domainType = 'Health';
      else if (mediaDomainCategories.has(fin.category)) domainType = 'Media';
      else if (utilityDomainCategories.has(fin.category)) domainType = 'Utility';
      else if (fin.category === 'PDF Tools') domainType = 'PDF Tool'; // Specific handle if needed
      else domainType = 'Tool';

      return {
        label: fin.label,
        detail: fin.category,
        type: domainType
      };
    }

    return null;
  };

  const selectedToolMeta = getSelectedToolMeta();

  // Dynamic page title and meta description for SEO
  useEffect(() => {
    const siteName = 'Digital Swiss Knife - Free Online Tools';
    if (selectedConversion && selectedToolMeta) {
      const tool = allTools.find(t => t.key === selectedConversion);
      document.title = `${selectedToolMeta.label} - ${siteName}`;
      // Update meta description
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', `${tool?.description || selectedToolMeta.label} - Free online tool. No signup, no upload, 100% private.`);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = `${tool?.description || selectedToolMeta.label} - Free online tool. No signup, no upload, 100% private.`;
        document.head.appendChild(meta);
      }
    } else {
      document.title = siteName;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', '300+ free online tools - calculators, converters, compilers, design tools, and more. 100% private, runs in your browser.');
      }
    }
  }, [selectedConversion, selectedToolMeta]);

  return (
    <div className="app">
      {/* Navbar with Search */}
      <nav className="navbar">
        <div className="navbar-container">
          <div
            className="navbar-brand-mobile"
            onClick={() => {
              setSelectedConversion(null);
              setActiveWelcomeSection(null);
              setSearchQuery('');
              const url = new URL(window.location);
              url.searchParams.delete('tool');
              window.history.pushState({ tool: null }, '', url);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span style={{ fontSize: '17px', fontWeight: 800, color: '#9ca3af', letterSpacing: '2px' }}>DSK</span>
          </div>
          <div className="navbar-tools">
            {/* Home button */}
            <div className="nav-item">
              <button
                className={`nav-button ${activeWelcomeSection === null && !selectedConversion ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setSelectedConversion(null);
                  setActiveWelcomeSection(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                {/* Home */}
              </button>
            </div>
            {navSections.map((section) => (
              <div key={section.key} className="nav-item">
                <button
                  className={`nav-button ${activeWelcomeSection === section.key && !selectedConversion ? 'active' : ''}`}
                  type="button"
                  onClick={() => {
                    setSelectedConversion(null);
                    setActiveWelcomeSection(section.key);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {section.label}
                </button>
                <div className="nav-dropdown">
                  {section.groups.map(([category, tools]) => (
                    <div key={category} className="nav-subitem">
                      <button
                        className="nav-subitem-label"
                        type="button"
                        onClick={() => {
                          if (tools.length > 0) {
                            handleToolSelect(tools[0].key);
                          }
                        }}
                      >
                        {category}
                        <span className="nav-subitem-arrow">›</span>
                      </button>
                      <div className="nav-submenu">
                        {tools.map((tool) => (
                          <a
                            key={tool.key}
                            className="nav-tool-item"
                            href={buildToolUrl(tool.key)}
                            onClick={(e) => {
                              e.preventDefault();
                              handleToolSelect(tool.key);
                            }}
                          >
                            {tool.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Search bar - full width, always visible */}
          <div className="navbar-search">
            <div className="search-wrapper">
              <input
                type="text"
                className="search-input-nav"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
              />
              {searchQuery && (
                <button
                  className="search-clear-nav"
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearchResults(false);
                  }}
                >
                  &times;
                </button>
              )}
              {showSearchResults && searchQuery.trim() && (
                <div className="search-results-dropdown">
                  {filteredTools.length > 0 ? (
                    filteredTools.map((tool) => (
                      <a
                        key={tool.key}
                        className="search-result-item"
                        href={buildToolUrl(tool.key)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleToolSelect(tool.key);
                        }}
                      >
                        <div>
                          <span className="result-label">{tool.label}</span>
                          {tool.description && <span className="result-desc" style={{ display: 'block', fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{tool.description}</span>}
                        </div>
                        <span className="result-type">{tool.category || tool.type}</span>
                      </a>
                    ))
                  ) : (
                    <div className="no-results-nav">No tools found for "{searchQuery}"</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Settings button */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowSettings(!showSettings)}
              style={{
                padding: '10px',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                background: showSettings ? '#4b5563' : '#f9fafb',
                color: showSettings ? '#fff' : '#374151',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
              title="Settings"
            >
              {currencySymbol}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {showSettings && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 1002 }} onClick={() => setShowSettings(false)} />
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                  zIndex: 1003,
                  minWidth: '220px'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Currency</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
                    {Object.keys(currencies).map(code => (
                      <button
                        key={code}
                        onClick={() => setCurrency(code)}
                        style={{
                          padding: '6px 10px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          background: currency === code ? '#4b5563' : '#f9fafb',
                          color: currency === code ? '#fff' : '#374151',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 600
                        }}
                      >{currencies[code].symbol} {code}</button>
                    ))}
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Units</div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {Object.keys(unitSystems).map(sys => (
                      <button
                        key={sys}
                        onClick={() => setUnitSystem(sys)}
                        style={{
                          padding: '6px 14px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          background: unitSystem === sys ? '#4b5563' : '#f9fafb',
                          color: unitSystem === sys ? '#fff' : '#374151',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 600,
                          flex: 1
                        }}
                      >{unitSystems[sys].label}</button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile search icon */}
          <button
            className="mobile-search-toggle"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            aria-label="Search"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>

        {/* Mobile expanded search bar - below navbar */}
        {mobileSearchOpen && (
          <div className="mobile-search-bar">
            <div className="search-wrapper">
              <input
                type="text"
                className="search-input-nav"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                autoFocus
              />
              <button
                className="search-clear-nav"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
              >&times;</button>
              {showSearchResults && searchQuery.trim() && (
                <div className="search-results-dropdown">
                  {filteredTools.length > 0 ? (
                    filteredTools.map((tool) => (
                      <a
                        key={tool.key}
                        className="search-result-item"
                        href={buildToolUrl(tool.key)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleToolSelect(tool.key);
                          setMobileSearchOpen(false);
                        }}
                      >
                        <div>
                          <span className="result-label">{tool.label}</span>
                          {tool.description && <span className="result-desc" style={{ display: 'block', fontSize: '11px', color: '#9ca3af', marginTop: '2px' }}>{tool.description}</span>}
                        </div>
                        <span className="result-type">{tool.category || tool.type}</span>
                      </a>
                    ))
                  ) : (
                    <div className="no-results-nav">No tools found for "{searchQuery}"</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mobile Category Bar - Inside navbar for seamless look */}
        <div className="mobile-category-bar">
          <div className="mobile-category-scroll">
            {/* Home pill */}
            <button
              className={`mobile-category-pill ${activeWelcomeSection === null && !selectedConversion ? 'active' : ''}`}
              onClick={() => {
                setSelectedConversion(null);
                setActiveWelcomeSection(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              {/* Home */}
            </button>
            {navSections.map((section) => (
              <button
                key={section.key}
                className={`mobile-category-pill ${activeWelcomeSection === section.key && !selectedConversion ? 'active' : ''}`}
                onClick={() => {
                  setSelectedConversion(null);
                  setActiveWelcomeSection(section.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                {section.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Click outside to close search results */}
      {showSearchResults && searchQuery.trim() && (
        <div
          className="search-backdrop"
          onClick={() => setShowSearchResults(false)}
        />
      )}

      <div className="container">
        {/* Commented out old header */}
        {/* <header>
          <div className="header-top">
            <h1>Document Converter</h1>
            <div className="all-tools-container">
              <button
                className="all-tools-button"
                onClick={() => setShowAllToolsDropdown(!showAllToolsDropdown)}
              >
                All Tools
                <span className="dropdown-arrow">{showAllToolsDropdown ? '' : ''}</span>
              </button>
              {showAllToolsDropdown && (
                <div className="all-tools-dropdown">
                  {categorizedConversions.map(([category, conversions]) => (
                    <div key={category} className="tool-category">
                      <button
                        className="category-title-btn"
                        onClick={() => {
                          if (conversions.length > 0) {
                            setSelectedConversion(conversions[0].key);
                            setShowAllToolsDropdown(false);
                            setSelectedFile(null);
                            setInputPreview(null);
                            setOutputPreview(null);
                            setConvertedBlob(null);
                            setMessage('');
                          }
                        }}
                      >
                        {category}
                        <span className="category-arrow">›</span>
                      </button>
                      <div className="category-tools">
                        {conversions.map((conv) => (
                          <button
                            key={conv.key}
                            className="tool-item"
                            onClick={() => {
                              setSelectedConversion(conv.key);
                              setShowAllToolsDropdown(false);
                              setSelectedFile(null);
                              setInputPreview(null);
                              setOutputPreview(null);
                              setConvertedBlob(null);
                              setMessage('');
                            }}
                          >
                            {conv.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <p className="subtitle">Convert your documents instantly - 100% client-side, secure & private</p>
        </header> */}

        {!selectedConversion ? (
          /* Welcome Screen when no tool selected */
          activeWelcomeSection === null ? (
            /* Home view - show welcome header with all category options */
            <div className="welcome-screen">
              <h2>Welcome to Digital Swiss Knife</h2>
              <p>Use the navbar or search bar above to find a tool</p>
              <div className="welcome-categories">
                {navSections.map((section) => (
                  <button
                    key={section.key}
                    className={`welcome-chip ${activeWelcomeSection === section.key ? 'active' : ''}`}
                    onClick={() => setActiveWelcomeSection(section.key)}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Category view - show only that category's tools directly */
            <div className="category-tools-screen">
              <h2 className="category-screen-title">
                {navSections.find((section) => section.key === activeWelcomeSection)?.label}
              </h2>
              {navSections
                .find((section) => section.key === activeWelcomeSection)
                ?.groups.map(([category, tools]) => (
                  <div key={category} id={`category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="welcome-section-group">
                    <div className="welcome-section-title">{category}</div>
                    <div className="welcome-section-tools">
                      {tools.map((tool) => (
                        <a
                          key={tool.key}
                          className="welcome-tool"
                          href={buildToolUrl(tool.key)}
                          onClick={(e) => {
                            e.preventDefault();
                            handleToolSelect(tool.key);
                          }}
                        >
                          {tool.label}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )
        ) : (
          <div className="converter-card">
            {/* Breadcrumb Navigation */}
            {selectedToolMeta && (
              <div className="tool-breadcrumb-wrapper">
              <nav className="tool-breadcrumb">
                <button
                  className="breadcrumb-link"
                  onClick={() => {
                    setSelectedConversion('');
                    setActiveWelcomeSection(null);
                    window.history.pushState({}, '', window.location.pathname);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                  Home
                </button>
                <span className="breadcrumb-separator">/</span>
                <button
                  className="breadcrumb-link"
                  onClick={() => {
                    setSelectedConversion('');
                    const sectionMap = {
                      'Document': 'documents',
                      'Image': 'images',
                      'Unit': 'units',
                      'Financial': 'finance',
                      'Science': 'science',
                      'Math': 'math',
                      'Developer': 'developer',
                      'Health': 'health',
                      'Media': 'media',
                      'Utility': 'utilities'
                    };
                    setActiveWelcomeSection(sectionMap[selectedToolMeta.type] || 'documents');
                    window.history.pushState({}, '', window.location.pathname);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {selectedToolMeta.type === 'Document' ? 'Documents' :
                   selectedToolMeta.type === 'Image' ? 'Images' :
                   selectedToolMeta.type === 'Unit' ? 'Units' :
                   selectedToolMeta.type === 'Financial' ? 'Financial' :
                   selectedToolMeta.type === 'Science' ? 'Science' :
                   selectedToolMeta.type === 'Math' ? 'Math' :
                   selectedToolMeta.type === 'Developer' ? 'Developer' :
                   selectedToolMeta.type === 'Health' ? 'Health' :
                   selectedToolMeta.type === 'Media' ? 'Media' :
                   selectedToolMeta.type === 'Utility' ? 'Utilities' :
                   selectedToolMeta.type}
                </button>
                {selectedToolMeta.detail && !selectedToolMeta.detail.includes('→') && (
                  <>
                    <span className="breadcrumb-separator">/</span>
                    <button
                      className="breadcrumb-link breadcrumb-subcategory"
                      onClick={() => {
                        setSelectedConversion('');
                        const sectionMap = {
                          'Document': 'documents',
                          'Image': 'images',
                          'Unit': 'units',
                          'Financial': 'finance',
                          'Science': 'science',
                          'Math': 'math',
                          'Developer': 'developer',
                          'Health': 'health',
                          'Media': 'media',
                          'Utility': 'utilities'
                        };
                        setActiveWelcomeSection(sectionMap[selectedToolMeta.type] || 'documents');
                        window.history.pushState({}, '', window.location.pathname);
                        // Scroll to the category after a short delay (with navbar offset)
                        setTimeout(() => {
                          const categoryId = selectedToolMeta.detail.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                          const element = document.getElementById(`category-${categoryId}`);
                          if (element) {
                            const navbarHeight = 80; // Account for fixed navbar
                            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
                            window.scrollTo({ top: elementPosition - navbarHeight, behavior: 'smooth' });
                          }
                        }, 100);
                      }}
                    >
                      {selectedToolMeta.detail}
                    </button>
                  </>
                )}
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-current">{selectedToolMeta.label}</span>
              </nav>
              </div>
            )}
            {/* Tool header removed - breadcrumb shows the tool name */}
            <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>Loading tool...</div>}>
            {/* Loan EMI Calculator */}
            {selectedConversion === 'loan-emi' ? (
              <LoanEMICalculator />
            ) : selectedConversion === 'loan-prepayment' ? (
              <LoanPrepaymentCalculator />
            ) : selectedConversion === 'loan-eligibility' ? (
              /* Loan Eligibility Calculator */
              <LoanEligibilityCalculator />
            ) : selectedConversion === 'loan-balance' ? (
              /* Loan Balance Calculator */
              <LoanBalanceCalculator />
            ) : selectedConversion === 'loan-refinance' ? (
              /* Loan Refinance Calculator */
              <LoanRefinanceCalculator />
            ) : selectedConversion === 'dti-calculator' ? (
              /* Debt-to-Income Calculator */
              <DebtToIncomeCalculator />
            ) : selectedConversion === 'credit-card-emi' ? (
              /* Credit Card EMI Calculator */
              <CreditCardEmiCalculator />
            ) : selectedConversion === 'credit-card-interest' ? (
              /* Credit Card Interest Calculator */
              <CreditCardInterestCalculator />
            ) : selectedConversion === 'personal-loan-vs-cc' ? (
              /* Personal Loan vs Credit Card Comparison */
              <PersonalLoanVsCreditCardCalculator />
            ) : selectedConversion === 'loan-affordability' ? (
              /* Loan Affordability Calculator */
              <LoanAffordabilityCalculator />
            ) : selectedConversion === 'compound-interest' ? (
              /* Compound Interest Calculator */
              <CompoundInterestCalculator />
            ) : selectedConversion === 'sip-calculator' ? (
              /* SIP Calculator */
              <SIPCalculator />
            ) : selectedConversion === 'lumpsum-calculator' ? (
              /* Lumpsum Calculator */
              <LumpsumCalculator />
            ) : selectedConversion === 'fd-calculator' ? (
              /* FD Calculator */
              <FDCalculator />
            ) : selectedConversion === 'rd-calculator' ? (
              /* RD Calculator */
              <RDCalculator />
            ) : selectedConversion === 'ppf-calculator' ? (
              /* PPF Calculator */
              <PPFCalculator />
            ) : selectedConversion === 'nps-calculator' ? (
              /* NPS Calculator */
              <NPSCalculator />
            ) : selectedConversion === 'retirement-calculator' ? (
              /* Retirement Calculator */
              <RetirementCalculator />
            ) : selectedConversion === 'pension-calculator' ? (
              /* Pension Calculator */
              <PensionCalculator />
            ) : selectedConversion === 'annuity-calculator' ? (
              /* Annuity Calculator */
              <AnnuityCalculator />
            ) : selectedConversion === 'post-retirement-expense' ? (
              /* Post-Retirement Expense Calculator */
              <PostRetirementExpenseCalculator />
            ) : selectedConversion === 'child-education-cost' ? (
              /* Child Education Cost Calculator */
              <ChildEducationCostCalculator />
            ) : selectedConversion === 'marriage-planning' ? (
              /* Marriage Planning Calculator */
              <MarriagePlanningCalculator />
            ) : selectedConversion === 'alimony-calculator' ? (
              /* Alimony Calculator */
              <AlimonyCalculator />
            ) : selectedConversion === 'vacation-goal' ? (
              /* Vacation Goal Calculator */
              <VacationGoalCalculator />
            ) : selectedConversion === 'wealth-target' ? (
              /* Wealth Target Calculator */
              <WealthTargetCalculator />
            ) : selectedConversion === 'electricity-bill' ? (
              /* Electricity Bill Calculator */
              <ElectricityBillCalculator />
            ) : selectedConversion === 'solar-panel-requirement' ? (
              /* Solar Panel Requirement Calculator */
              <SolarPanelRequirementCalculator />
            ) : selectedConversion === 'carbon-footprint' ? (
              /* Carbon Footprint Estimator */
              <CarbonFootprintEstimator />
            ) : selectedConversion === 'water-consumption' ? (
              /* Water Consumption Calculator */
              <WaterConsumptionCalculator />
            ) : selectedConversion === 'fuel-consumption' ? (
              /* Fuel Consumption Calculator */
              <FuelConsumptionCalculator />
            ) : selectedConversion === 'base64-tool' ? (
              /* Base64 Encoder / Decoder */
              <Base64EncoderDecoder />
            ) : selectedConversion === 'json-formatter' ? (
              /* JSON Formatter / Validator */
              <JsonFormatterValidator />
            ) : selectedConversion === 'xml-formatter' ? (
              /* XML Formatter */
              <XmlFormatter />
            ) : selectedConversion === 'regex-tester' ? (
              /* Regex Tester */
              <RegexTester />
            ) : selectedConversion === 'uuid-generator' ? (
              /* UUID Generator */
              <UuidGenerator />
            ) : selectedConversion === 'hash-generator' ? (
              /* Hash Generator */
              <HashGenerator />
            ) : selectedConversion === 'jwt-decoder' ? (
              /* JWT Decoder */
              <JwtDecoder />
            ) : selectedConversion === 'password-strength' ? (
              /* Password Strength Checker */
              <PasswordStrengthChecker />
            ) : selectedConversion === 'text-analyzer' ? (
              /* Text Analyzer */
              <TextAnalyzer />
            ) : selectedConversion === 'text-case-converter' ? (
              /* Text Case Converter */
              <TextCaseConverter />
            ) : selectedConversion === 'url-encoder' ? (
              /* URL Encoder / Decoder */
              <UrlEncoderDecoder />
            ) : selectedConversion === 'hmac-generator' ? (
              /* HMAC Generator */
              <HmacGenerator />
            ) : selectedConversion === 'password-generator' ? (
              /* Random Password Generator */
              <RandomPasswordGenerator />
            ) : selectedConversion === 'api-key-generator' ? (
              /* API Key Generator */
              <ApiKeyGenerator />
            ) : selectedConversion === 'qr-code-generator' ? (
              /* QR Code Generator */
              <QrCodeGenerator />
            ) : selectedConversion === 'html-escape' ? (
              /* HTML Escape / Unescape */
              <HtmlEscapeUnescape />
            ) : selectedConversion === 'timestamp-converter' ? (
              <TimestampConverter />
            ) : selectedConversion === 'cron-parser' ? (
              <CronExpressionParser />
            ) : selectedConversion === 'http-header-parser' ? (
              <HttpHeaderParser />
            ) : selectedConversion === 'user-agent-parser' ? (
              <UserAgentParser />
            ) : selectedConversion === 'log-formatter' ? (
              <LogFormatter />
            ) : selectedConversion === 'diff-checker' ? (
              <DiffChecker />
            ) : selectedConversion === 'python-compiler' ? (
              <PythonCompiler />
            ) : selectedConversion === 'javascript-compiler' ? (
              <JavaScriptCompiler />
            ) : selectedConversion === 'typescript-compiler' ? (
              <TypeScriptCompiler />
            ) : selectedConversion === 'cpp-compiler' ? (
              <CppCompiler />
            ) : selectedConversion === 'html-playground' ? (
              <HtmlPlayground />
            ) : selectedConversion === 'mock-json-generator' ? (
              <MockJsonGenerator />
            ) : selectedConversion === 'fake-data-generator' ? (
              <FakeDataGenerator />
            ) : selectedConversion === 'ip-subnet-calculator' ? (
              <IpSubnetCalculator />
            ) : selectedConversion === 'timezone-converter' ? (
              <TimeZoneConverter />
            ) : selectedConversion === 'checksum-calculator' ? (
              <ChecksumCalculator />
            ) : selectedConversion === 'binary-string-analyzer' ? (
              <BinaryStringAnalyzer />
            ) : selectedConversion === 'base-converter' ? (
              <BaseConverter />
            ) : selectedConversion === 'color-converter' ? (
              <ColorConverter />
            ) : selectedConversion === 'css-box-shadow' ? (
              <CssBoxShadowGenerator />
            ) : selectedConversion === 'css-gradient' ? (
              <CssGradientGenerator />
            ) : selectedConversion === 'css-border-radius' ? (
              <CssBorderRadiusGenerator />
            ) : selectedConversion === 'html-table-generator' ? (
              <HtmlTableGenerator />
            ) : selectedConversion === 'markdown-previewer' ? (
              <MarkdownPreviewer />
            ) : selectedConversion === 'keyword-density' ? (
              <KeywordDensityChecker />
            ) : selectedConversion === 'readability-calculator' ? (
              <ReadabilityCalculator />
            ) : selectedConversion === 'lorem-ipsum' ? (
              <LoremIpsumGenerator />
            ) : selectedConversion === 'text-randomizer' ? (
              <TextRandomizer />
            ) : selectedConversion === 'constitution' ? (
              <ConstitutionReader />
            ) : selectedConversion === 'dictionary' ? (
              <Dictionary />
            ) : selectedConversion === 'sql-formatter' ? (
              <SqlFormatter />
            ) : selectedConversion === 'gratuity-calculator' ? (
              /* Gratuity Calculator */
              <GratuityCalculator />
            ) : selectedConversion === 'income-tax' ? (
              /* Income Tax Calculator */
              <IncomeTaxCalculator />
            ) : selectedConversion === 'gst-calculator' ? (
              /* GST Calculator */
              <GSTCalculator />
            ) : selectedConversion === 'hra-calculator' ? (
              /* HRA Calculator */
              <HRACalculator />
            ) : selectedConversion === 'tds-calculator' ? (
              /* TDS Calculator */
              <TDSCalculator />
            ) : selectedConversion === 'bmi-calculator' ? (
              /* BMI Calculator */
              <BMICalculator />
            ) : selectedConversion === 'bmr-calculator' ? (
              /* BMR Calculator */
              <BMRCalculator />
            ) : selectedConversion === 'ideal-weight' ? (
              /* Ideal Weight Calculator */
              <IdealWeightCalculator />
            ) : selectedConversion === 'water-intake' ? (
              /* Water Intake Calculator */
              <WaterIntakeCalculator />
            ) : selectedConversion === 'macro-nutrients' ? (
              /* Macro Nutrient Calculator */
              <MacroNutrientCalculator />
            ) : selectedConversion === 'heart-rate-zones' ? (
              /* Heart Rate Zone Calculator */
              <HeartRateZoneCalculator />
            ) : selectedConversion === 'ovulation-calculator' ? (
              /* Ovulation / Fertility Calculator */
              <OvulationCalculator />
            ) : selectedConversion === 'pregnancy-due-date' ? (
              /* Pregnancy Due Date Calculator */
              <PregnancyDueDateCalculator />
            ) : selectedConversion === 'step-distance' ? (
              /* Step / Distance Calculator */
              <StepDistanceCalculator />
            ) : selectedConversion === 'body-fat' ? (
              /* Body Fat Calculator */
              <BodyFatCalculator />
            ) : selectedConversion === 'tfr-calculator' ? (
              /* TFR Calculator */
              <TFRCalculator />
            ) : selectedConversion === 'percentage-calculator' ? (
              /* Percentage Calculator */
              <PercentageCalculator />
            ) : selectedConversion === 'average-calculator' ? (
              /* Average Calculator */
              <AverageCalculator />
            ) : selectedConversion === 'ratio-calculator' ? (
              /* Ratio Calculator */
              <RatioCalculator />
            ) : selectedConversion === 'fraction-calculator' ? (
              /* Fraction Calculator */
              <FractionCalculator />
            ) : selectedConversion === 'algebra-solver' ? (
              /* Algebra Equation Solver */
              <AlgebraEquationSolver />
            ) : selectedConversion === 'matrix-calculator' ? (
              /* Matrix Calculator */
              <MatrixCalculator />
            ) : selectedConversion === 'determinant-calculator' ? (
              /* Determinant Calculator */
              <DeterminantCalculator />
            ) : selectedConversion === 'log-calculator' ? (
              /* Log Calculator */
              <LogCalculator />
            ) : selectedConversion === 'log-table' ? (
              /* Log Table Generator */
              <LogTableGenerator />
            ) : selectedConversion === 'trigonometry' ? (
              /* Trigonometry Calculator */
              <TrigonometryCalculator />
            ) : selectedConversion === 'scientific-calculator' ? (
              /* Scientific Calculator */
              <ScientificCalculator />
            ) : selectedConversion === 'roman-numeral' ? (
              <RomanNumeralConverter />
            ) : selectedConversion === 'scientific-notation' ? (
              <ScientificNotationConverter />
            ) : selectedConversion === 'time-calculator' ? (
              <TimeCalculator />
            ) : selectedConversion === 'big-number-calc' ? (
              <BigNumberCalculator />
            ) : selectedConversion === 'z-table' ? (
              <ZTableGenerator />
            ) : selectedConversion === 'dice-roller' ? (
              <DiceRoller />
            ) : selectedConversion === 'coin-flipper' ? (
              <CoinFlipper />
            ) : selectedConversion === 'polynomial-calc' ? (
              <PolynomialCalculator />
            ) : selectedConversion === 'geometry-2d' ? (
              <Geometry2DCalculator />
            ) : selectedConversion === 'pascals-triangle' ? (
              <PascalsTriangleGenerator />
            ) : selectedConversion === 'continued-fraction' ? (
              <ContinuedFractionConverter />
            ) : selectedConversion === 'crt-solver' ? (
              <ChineseRemainderTheoremSolver />
            ) : selectedConversion === 'voltage-divider' ? (
              <VoltageDividerCalculator />
            ) : selectedConversion === 'wire-gauge' ? (
              <WireGaugeCalculator />
            ) : selectedConversion === 'dbm-converter' ? (
              <DbmConverter />
            ) : selectedConversion === 'gear-ratio' ? (
              <GearRatioCalculator />
            ) : selectedConversion === 'beam-deflection' ? (
              <BeamDeflectionCalculator />
            ) : selectedConversion === 'stress-strain' ? (
              <StressStrainCalculator />
            ) : selectedConversion === 'heat-transfer' ? (
              <HeatTransferCalculator />
            ) : selectedConversion === 'half-life' ? (
              <HalfLifeCalculator />
            ) : selectedConversion === 'sp-resistor' ? (
              <SeriesParallelResistorCalculator />
            ) : selectedConversion === 'sp-capacitor' ? (
              <SeriesParallelCapacitorCalculator />
            ) : selectedConversion === 'sp-inductor' ? (
              <SeriesParallelInductorCalculator />
            ) : selectedConversion === 'rc-rl-time' ? (
              <RcRlTimeConstantCalculator />
            ) : selectedConversion === 'rlc-resonance' ? (
              <RlcResonanceCalculator />
            ) : selectedConversion === 'cap-code' ? (
              <CapacitorCodeDecoder />
            ) : selectedConversion === 'smd-resistor-code' ? (
              <SmdResistorCodeDecoder />
            ) : selectedConversion === '555-timer' ? (
              <Timer555Calculator />
            ) : selectedConversion === 'opamp-gain' ? (
              <OpAmpGainCalculator />
            ) : selectedConversion === 'lm317' ? (
              <Lm317Calculator />
            ) : selectedConversion === 'battery-life' ? (
              <BatteryLifeCalculator />
            ) : selectedConversion === 'ac-rms-peak' ? (
              <AcRmsPeakConverter />
            ) : selectedConversion === 'power-factor' ? (
              <PowerFactorCalculator />
            ) : selectedConversion === 'transformer' ? (
              <TransformerCalculator />
            ) : selectedConversion === 'rc-filter' ? (
              <LowHighPassFilterCalculator />
            ) : selectedConversion === 'color-palette' ? (
              <ColorPaletteGenerator />
            ) : selectedConversion === 'color-contrast' ? (
              <ColorContrastChecker />
            ) : selectedConversion === 'color-mixer' ? (
              <ColorMixer />
            ) : selectedConversion === 'color-blindness' ? (
              <ColorBlindnessSimulator />
            ) : selectedConversion === 'font-scale' ? (
              <FontSizeScaleCalculator />
            ) : selectedConversion === 'aspect-ratio' ? (
              <AspectRatioCalculator />
            ) : selectedConversion === 'css-grid-calc' ? (
              <CssGridCalculator />
            ) : selectedConversion === 'social-media-sizer' ? (
              <SocialMediaImageSizer />
            ) : selectedConversion === 'meta-tag-gen' ? (
              <MetaTagGenerator />
            ) : selectedConversion === 'spacing-scale' ? (
              <SpacingScaleGenerator />
            ) : selectedConversion === 'line-height' ? (
              <LineHeightCalculator />
            ) : selectedConversion === 'favicon-gen' ? (
              <FaviconGenerator />
            ) : selectedConversion === 'word-counter' ? (
              <WordCharacterCounter />
            ) : selectedConversion === 'age-calculator' ? (
              <AgeCalculator />
            ) : selectedConversion === 'tip-calculator' ? (
              <TipCalculator />
            ) : selectedConversion === 'internet-speed-test' ? (
              <InternetSpeedTest />
            ) : selectedConversion === 'date-difference' ? (
              <DateDifferenceCalculator />
            ) : selectedConversion === 'perpetual-calendar' ? (
              <PerpetualCalendar />
            ) : selectedConversion === 'angle-meter' ? (
              <AngleMeter />
            ) : selectedConversion === 'morse-code' ? (
              <MorseCodeTools />
            ) : selectedConversion === 'probability-calculator' ? (
              /* Probability Calculator */
              <ProbabilityCalculator />
            ) : selectedConversion === 'statistics-calculator' ? (
              /* Statistics Calculator */
              <StatisticsCalculator />
            ) : selectedConversion === 'gpa-calculator' ? (
              /* GPA / CGPA Calculator */
              <GPACalculator />
            ) : selectedConversion === 'score-percentage' ? (
              /* Score Percentage Calculator */
              <ScorePercentageCalculator />
            ) : selectedConversion === 'random-sample-generator' ? (
              <RandomSampleGenerator />
            ) : selectedConversion === 'stopwatch' ? (
              <Stopwatch />
            ) : selectedConversion === 'countdown-timer' ? (
              <CountdownTimer />
            ) : selectedConversion === 'pomodoro-timer' ? (
              <PomodoroTimer />
            ) : selectedConversion === 'graph-plotter' ? (
              <GraphPlotter />
            ) : selectedConversion === 'polynomial-roots' ? (
              <PolynomialRoots />
            ) : selectedConversion === 'complex-calculator' ? (
              <ComplexCalculator />
            ) : selectedConversion === 'inequality-solver' ? (
              <InequalitySolver />
            ) : selectedConversion === 'expression-expander' ? (
              <AlgebraicExpressionExpander />
            ) : selectedConversion === 'system-solver' ? (
              <SystemSolver />
            ) : selectedConversion === 'matrix-inverse' ? (
              <MatrixInverseCalculator />
            ) : selectedConversion === 'matrix-rank' ? (
              <MatrixRankCalculator />
            ) : selectedConversion === 'matrix-decomposition' ? (
              <MatrixDecompositionCalculator />
            ) : selectedConversion === 'eigen-calculator' ? (
              <EigenCalculator />
            ) : selectedConversion === 'vector-calculator' ? (
              <VectorCalculator />
            ) : selectedConversion === 'linear-visualizer' ? (
              <LinearTransformationVisualizer />
            ) : selectedConversion === 'z-score-calculator' ? (
              <ZScoreCalculator />
            ) : selectedConversion === 'hypothesis-testing' ? (
              <HypothesisTestingCalculator />
            ) : selectedConversion === 'regression-analysis' ? (
              <RegressionCalculator />
            ) : selectedConversion === 'probability-distributions' ? (
              <ProbabilityDistributionsCalculator />
            ) : selectedConversion === 'bayesian-probability' ? (
              <BayesianCalculator />
            ) : selectedConversion === 'calculus-tool' ? (
              <CalculusTool />
            ) : selectedConversion === 'series-calculator' ? (
              <SeriesCalculator />
            ) : selectedConversion === 'fourier-visualizer' ? (
              <FourierSeriesVisualizer />
            ) : selectedConversion === 'geometry-3d' ? (
              <Geometry3DCalculator />
            ) : selectedConversion === 'geometry-coordinate' ? (
              <GeometryCoordinateCalculator />
            ) : selectedConversion === 'triangle-solver' ? (
              <TriangleSolver />
            ) : selectedConversion === 'vector-operations' ? (
              <VectorCalculator />
            ) : selectedConversion === 'number-theory' ? (
              <NumberTheoryCalculator />
            ) : selectedConversion === 'sequence-generator' ? (
              <SequenceGenerator />
            ) : selectedConversion === 'set-operations' ? (
              <SetOperationsCalculator />
            ) : selectedConversion === 'truth-table' ? (
              <TruthTableGenerator />
            ) : selectedConversion === 'logic-gate' ? (
              <LogicGateSimulator />
            ) : selectedConversion === 'graph-theory' ? (
              <GraphTheoryCalculator />
            ) : selectedConversion === 'root-finding' ? (
              <RootFindingCalculator />
            ) : selectedConversion === 'numerical-integration' ? (
              <NumericalIntegrationCalculator />
            ) : selectedConversion === 'interpolation' ? (
              <InterpolationCalculator />
            ) : selectedConversion === 'function-plotter' ? (
              <FunctionPlotter />
            ) : selectedConversion === 'parametric-plotter' ? (
              <ParametricCurvePlotter />
            ) : selectedConversion === 'vector-field' ? (
              <VectorFieldVisualizer />
            ) : selectedConversion === 'complex-plane' ? (
              <ComplexPlanePlotter />
            ) : selectedConversion === 'inequality-graph' ? (
              <InequalityGraphTool />
            ) : selectedConversion === 'complex-calculator' ? (
              <ComplexNumberCalculator />
            ) : selectedConversion === 'laplace-transform' ? (
              <LaplaceTransformCalculator />
            ) : selectedConversion === 'molar-mass' ? (
              <MolarMassCalculator />
            ) : selectedConversion === 'stoichiometry' ? (
              <StoichiometryCalculator />
            ) : selectedConversion === 'empirical-formula' ? (
              <EmpiricalFormulaCalculator />
            ) : selectedConversion === 'yield-calculator' ? (
              <YieldCalculator />
            ) : selectedConversion === 'reaction-balancer' ? (
              <ReactionBalancer />
            ) : selectedConversion === 'concentration-calc' ? (
              <ConcentrationCalculator />
            ) : selectedConversion === 'ph-calculator' ? (
              <pHCalculator />
            ) : selectedConversion === 'buffer-calculator' ? (
              <BufferCalculator />
            ) : selectedConversion === 'titration-calculator' ? (
              <TitrationCalculator />
            ) : selectedConversion === 'gas-law' ? (
              <GasLawCalculator />
            ) : selectedConversion === 'thermodynamics' ? (
              <ThermodynamicsCalculator />
            ) : selectedConversion === 'electrochemistry' ? (
              <ElectrochemistryCalculator />
            ) : selectedConversion === 'redox-balancer' ? (
              <RedoxBalancer />
            ) : selectedConversion === 'organic-chemistry' ? (
              <OrganicChemistryCalculator />
            ) : selectedConversion === 'kinetics' ? (
              <KineticsCalculator />
            ) : selectedConversion === 'atomic' ? (
              <AtomicCalculator />
            ) : selectedConversion === 'spectrophotometry' ? (
              <SpectrophotometryCalculator />
            ) : selectedConversion === 'physical-chemistry' ? (
              <PhysicalChemistryCalculator />
            ) : selectedConversion === 'molecular-visualizer' ? (
              <MolecularVisualizerCalculator />
            ) : selectedConversion === 'iupac-generator' ? (
              <IUPACNameGenerator />
            ) : selectedConversion === 'mechanics' ? (
              <MechanicsCalculator />
            ) : selectedConversion === 'rotational-mechanics' ? (
              <RotationalMechanicsCalculator />
            ) : selectedConversion === 'physics-thermo' ? (
              <PhysicsThermodynamicsCalculator />
            ) : selectedConversion === 'electromagnetism' ? (
              <ElectromagnetismCalculator />
            ) : selectedConversion === 'modern-physics' ? (
              <ModernPhysicsCalculator />
            ) : selectedConversion === 'fluid-mechanics' ? (
              <FluidMechanicsCalculator />
            ) : selectedConversion === 'gravitation' ? (
              <GravitationCalculator />
            ) : selectedConversion === 'waves-optics' ? (
              <WavesOpticsCalculator />
            ) : selectedConversion === 'physics-visualizer' ? (
              <PhysicsVisualizer />
            ) : selectedConversion === 'genetics' ? (
              <GeneticsCalculator />
            ) : selectedConversion === 'molecular-biology' ? (
              <MolecularBiologyCalculator />
            ) : selectedConversion === 'cell-biology' ? (
              <CellBiologyCalculator />
            ) : selectedConversion === 'biochemistry' ? (
              <BiochemistryCalculator />
            ) : selectedConversion === 'health' ? (
              <HealthCalculator />
            ) : selectedConversion === 'microbiology' ? (
              <MicrobiologyCalculator />
            ) : selectedConversion === 'ecology' ? (
              <EcologyCalculator />
            ) : selectedConversion === 'lab-calc' ? (
              <LabCalculator />
            ) : selectedConversion === 'evolution' ? (
              <EvolutionCalculator />
            ) : selectedConversion === 'bioinformatics' ? (
              <BioinformaticsCalculator />
            ) : selectedConversion === 'plant-phys' ? (
              <PlantPhysiologyCalculator />
            ) : selectedConversion === 'repro' ? (
              <ReproductiveBiologyCalculator />
            ) : selectedConversion === 'biotech' ? (
              <BiotechCalculator />
            ) : selectedConversion === 'taxonomy' ? (
              <TaxonomyCalculator />
            ) : selectedConversion === 'geography' ? (
              <GeographyCalculator />
            ) : selectedConversion === 'climate' ? (
              <ClimateCalculator />
            ) : selectedConversion === 'geology' ? (
              <GeologyCalculator />
            ) : selectedConversion === 'cartography' ? (
              <CartographyCalculator />
            ) : selectedConversion === 'oceanography' ? (
              <OceanographyCalculator />
            ) : selectedConversion === imagesToPdfTool.key ? (
              <ImagesToPdf />
            ) : selectedConversion === 'photo-editor' ? (
              <PhotoEditor />
            ) : selectedConversion === 'document-scanner' ? (
              <DocumentScanner />
            ) : selectedConversion === 'aes-encryptor' ? (
              <AesEncryptor />
            ) : selectedConversion === 'audio-tools' ? (
              <AudioTools />
            ) : selectedConversion === 'audio-visualizer' ? (
              <AudioVisualizer />
            ) : selectedConversion === 'piano-keyboard' ? (
              <PianoKeyboard />
            ) : selectedConversion === 'resistor-colors' ? (
              <ResistorColorCode />
            ) : selectedConversion === 'price-comparator' ? (
              <PriceUnitComparator />
            ) : selectedConversion === 'pomodoro-timer' ? (
              <PomodoroTimer />
            ) : selectedConversion === 'qrcode-generator' ? (
              <QrCodeGenerator />
            ) : selectedConversion === 'batch-renamer' ? (
              <BatchRenamer />
            ) : selectedConversion === 'duplicate-file-finder' ? (
              <DuplicateFileFinder />
            ) : selectedConversion === 'metadata-remover' ? (
              <ImageMetadataRemover />
            ) : selectedConversion === 'watermark-tool' ? (
              <WatermarkTool />
            ) : selectedConversion === 'diff-checker' ? (
              <DiffChecker />
            ) : selectedConversion === 'video-extractor' ? (
              <VideoFrameExtractor />
            ) : selectedConversion === 'screen-recorder' ? (
              <ScreenRecorder onEditRecording={(recording) => handleToolSelect('video-editor', { recording })} />
            ) : selectedConversion === 'video-editor' ? (
              <VideoEditor initialVideo={videoEditorInput} />
            ) : selectedConversion === 'video-calculators' ? (
              <VideoCalculators />
            ) : selectedConversion === 'subtitle-shifter' ? (
              <SubtitleTimeShifter />
            ) : selectedConversion === 'cinematography-tools' ? (
              <CinematographyTools />
            ) : selectedConversion === 'pdf-tools' ? (
              <PdfTools />
            ) : selectedConversion === 'pdf-redactor' ? (
              <PdfRedactor />
            ) : selectedConversion === 'pdf-version-compare' ? (
              <PdfVersionCompare />
            ) : selectedConversion === 'home-loan-emi' ? (
              /* Home Loan EMI Calculator */
              <HomeLoanCalculator />
            ) : selectedConversion === 'mortgage-affordability' ? (
              /* Mortgage Affordability Calculator */
              <MortgageAffordabilityCalculator />
            ) : selectedConversion === 'property-rates' ? (
              <PropertyRates />
            ) : selectedConversion === 'property-roi' ? (
              /* Property ROI Calculator */
              <PropertyROICalculator />
            ) : selectedConversion === 'rent-vs-buy' ? (
              /* Rent vs Buy Calculator */
              <RentVsBuyCalculator />
            ) : selectedConversion === 'simple-interest' ? (
              /* Simple Interest Calculator */
              <SimpleInterestCalculator />
            ) : selectedConversion === 'savings-goal' ? (
              /* Savings Goal Calculator */
              <SavingsGoalCalculator />
            ) : selectedConversion === 'mutual-fund-return' ? (
              /* Mutual Fund Return Calculator */
              <MutualFundReturnCalculator />
            ) : selectedConversion === 'swp-calculator' ? (
              /* SWP Calculator */
              <SWPCalculator />
            ) : selectedConversion === 'portfolio-allocation' ? (
              /* Portfolio Allocation Calculator */
              <PortfolioAllocationCalculator />
            ) : selectedConversion === 'asset-allocation' ? (
              /* Asset Allocation Calculator */
              <AssetAllocationCalculator />
            ) : selectedConversion === 'future-value' ? (
              /* Future Value Calculator */
              <FutureValueCalculator />
            ) : selectedConversion === 'present-value' ? (
              /* Present Value Calculator */
              <PresentValueCalculator />
            ) : selectedConversion === 'inflation-impact' ? (
              /* Inflation Impact Calculator */
              <InflationImpactCalculator />
            ) : selectedConversion === 'rule-of-72' ? (
              /* Rule of 72 Calculator */
              <RuleOf72Calculator />
            ) : selectedConversion === 'irr-calculator' ? (
              /* IRR Calculator */
              <IRRCalculator />
            ) : selectedConversion === 'savings-account-interest' ? (
              /* Savings Account Interest Calculator */
              <SavingsAccountInterestCalculator />
            ) : selectedConversion === 'senior-citizen-savings' ? (
              /* Senior Citizen Savings Scheme Calculator */
              <SeniorCitizenSavingsCalculator />
            ) : selectedConversion === 'post-office-savings' ? (
              /* Post Office Savings Calculator */
              <PostOfficeSavingsCalculator />
            ) : selectedConversion === 'recurring-savings-goal' ? (
              /* Recurring Savings Goal Calculator */
              <RecurringSavingsGoalCalculator />
            ) : selectedConversion === 'sukanya-samriddhi' ? (
              /* Sukanya Samriddhi Calculator */
              <SukanyaSamriddhiCalculator />
            ) : selectedConversion === 'life-insurance' ? (
              /* Life Insurance Calculator */
              <LifeInsuranceCalculator />
            ) : selectedConversion === 'health-insurance' ? (
              /* Health Insurance Calculator */
              <HealthInsuranceCalculator />
            ) : selectedConversion === 'roi-calculator' ? (
              /* ROI Calculator */
              <ROICalculator />
            ) : selectedConversion === 'cagr-calculator' ? (
              /* CAGR Calculator */
              <CAGRCalculator />
            ) : selectedConversion === 'xirr-calculator' ? (
              /* XIRR Calculator */
              <XIRRCalculator />
            ) : selectedConversion === 'capital-gains' ? (
              /* Capital Gains Calculator */
              <CapitalGainsCalculator />
            ) : selectedConversion === 'rental-yield' ? (
              /* Rental Yield Calculator */
              <RentalYieldCalculator />
            ) : selectedConversion === 'net-worth' ? (
              /* Net Worth Calculator */
              <NetWorthCalculator />
            ) : selectedConversion === 'emergency-fund' ? (
              /* Emergency Fund Calculator */
              <EmergencyFundCalculator />
            ) : selectedConversion === 'fire-calculator' ? (
              /* FIRE Calculator */
              <FIRECalculator />
            ) : selectedConversion === 'stock-return' ? (
              /* Stock Return Calculator */
              <StockReturnCalculator />
            ) : selectedConversion === 'loan-comparison' ? (
              /* Loan Comparison Calculator */
              <LoanComparisonCalculator />
            ) : selectedConversion === 'salary-take-home' ? (
              /* Salary Take Home Calculator */
              <SalaryTakeHomeCalculator />
            ) : selectedConversion === 'salary-increment' ? (
              /* Salary Increment Tracker */
              <SalaryIncrementTracker />
            ) : selectedConversion === 'profit-margin' ? (
              /* Profit Margin Calculator */
              <ProfitMarginCalculator />
            ) : selectedConversion === 'break-even' ? (
              /* Break-Even Calculator */
              <BreakEvenCalculator />
            ) : selectedConversion === 'discount-calculator' ? (
              /* Discount Calculator */
              <DiscountCalculator />
            ) : selectedConversion === 'pricing-calculator' ? (
              /* Pricing Calculator */
              <PricingCalculator />
            ) : selectedConversion === 'inventory-turnover' ? (
              /* Inventory Turnover Calculator */
              <InventoryTurnoverCalculator />
            ) : selectedConversion === 'markup-calculator' ? (
              /* Markup Calculator */
              <MarkupCalculator />
            ) : selectedConversion === 'tax-inclusive-pricing' ? (
              /* Tax-Inclusive Pricing Calculator */
              <TaxInclusivePricingCalculator />
            ) : selectedConversion === 'multi-tier-discount' ? (
              /* Multi-Tier Discount Calculator */
              <MultiTierDiscountCalculator />
            ) : selectedConversion === 'gmroi-calculator' ? (
              /* GMROI Calculator */
              <GMROICalculator />
            ) : selectedConversion === 'dividend-yield' ? (
              /* Dividend Yield Calculator */
              <DividendYieldCalculator />
            ) : selectedConversion === 'break-even-price' ? (
              /* Break-even Price Calculator */
              <BreakEvenPriceCalculator />
            ) : selectedConversion === 'risk-reward' ? (
              /* Risk Reward Calculator */
              <RiskRewardCalculator />
            ) : selectedConversion === 'position-size' ? (
              /* Position Size Calculator */
              <PositionSizeCalculator />
            ) : selectedConversion === 'options-profit' ? (
              /* Options Profit Calculator */
              <OptionsProfitCalculator />
            ) : selectedConversion === 'futures-profit' ? (
              /* Futures Profit Calculator */
              <FuturesProfitCalculator />
            ) : isUnitConversion() ? (
              /* Unit Converter UI */
              <UnitConverter
                conversionKey={selectedConversion}
                conversionInfo={unitConversionMap[selectedConversion]}
                converter={unitConvertersWithPreview[selectedConversion]}
              />
            ) : (
              /* File Upload Container (expands to show input preview after upload) */
              <div className={`file-upload-section ${inputPreview ? 'expanded' : ''}`}>
                {!inputPreview && !showHtmlInput ? (
                  /* Initial Upload UI */
                  <>
                    <label htmlFor="fileInput" className="file-upload-label-new">
                      <div className="upload-header">
                        <div className="upload-conversion-type">{(conversionMap[selectedConversion] || imageConversionMap[selectedConversion])?.label}</div>
                        <div className="upload-title">Upload your {getExpectedFileType()} file</div>
                      </div>

                      <div className="upload-content">
                        <div className="upload-text">
                          Click to browse or drag and drop your file here
                        </div>
                        {selectedConversionInfo?.description && <p>{selectedConversionInfo.description}</p>}
                      </div>

                      <div className="upload-actions">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById('fileInput').click();
                          }}
                          className="upload-button-primary"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                          </svg>
                          Choose File
                        </button>
                        {supportsTextPaste && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowHtmlInput(true);
                            }}
                            className="upload-button-primary"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                              <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                            </svg>
                            Paste {pasteFormatLabel}
                          </button>
                        )}
                        {hasSampleFile(selectedConversionInfo?.fromType) && (
                          <SampleFilesButton key={selectedConversion} className="upload-button-secondary"
                            formats={[selectedConversionInfo.fromType]} onLoad={([file]) => loadConversionFile(file, true)} />
                        )}
                      </div>
                    </label>
                    <input
                      id="fileInput"
                      type="file"
                      onChange={(event) => loadConversionFile(event.target.files[0])}
                      className="file-input"
                      accept={getAcceptedFileTypes()}
                    />
                  </>
                ) : showHtmlInput ? (
                  /* Text Input Textarea - Same Layout as File Upload */
                  <label className="file-upload-label-new">
                    <div className="upload-header">
                      <div className="upload-conversion-type">{selectedConversionInfo?.label || 'Conversion'}</div>
                      <div className="upload-title">Paste your {pasteFormatLabel} code</div>
                    </div>

                    <div className="upload-content">
                      <textarea
                        value={htmlInput}
                        onChange={(e) => setHtmlInput(e.target.value)}
                        placeholder={`Paste your ${pasteFormatLabel} code here...`}
                        className="html-textarea-inline"
                      />
                    </div>

                    <div className="upload-actions">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowHtmlInput(false);
                          setHtmlInput('');
                        }}
                        className="upload-button-secondary"
                      >
                        ← Back to File Upload
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          if (!htmlInput.trim()) {
                            setMessage(`Please enter some ${pasteFormatLabel} code`);
                            return;
                          }
                          setHtmlPreviewModal(true);
                        }}
                        className="upload-button-primary"
                        disabled={!htmlInput.trim()}
                      >
                        Preview {pasteFormatLabel}
                      </button>
                    </div>
                  </label>
                ) : (
                  /* Uploaded File UI - Linear Layout */
                  <>
                    {/* Compact File Header with Edit/Reset */}
                    <div className="uploaded-file-compact">
                      <div className="file-info-compact">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                        <span className="file-name-compact">{selectedFile.name}</span>
                        <span className="file-size-compact">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <div className="file-actions-compact">
                        {isSampleFile && (
                          <button type="button" className="view-button-compact"
                            onClick={() => downloadFile(selectedFile, selectedFile.name)}>Download sample</button>
                        )}
                        {!preservesWorkbook && ['text', 'json', 'html', 'markdown', 'csv', 'excel'].includes(inputPreview?.type) && (
                          <EnhancedEditor
                            preview={inputPreview}
                            label={selectedFile.name}
                            onSave={handleEditSave}
                            isInputPreview={true}
                            onEditingChange={setIsEditing}
                            compactMode={true}
                          />
                        )}
                        {inputPreview?.type === 'image' && (
                          <button
                            onClick={() => setShowImageModal(true)}
                            className="view-button-compact"
                            type="button"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            View
                          </button>
                        )}
                        <button onClick={handleReset} className="reset-button-compact" type="button">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                            <path d="M3 3v5h5"></path>
                          </svg>
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Quality Controls if applicable */}
                    {renderQualityControlBlock()}
                    {selectedConversion === 'svg-png' && (
                      <fieldset className="quality-control-panel">
                        <legend>PNG size in pixels</legend>
                        <p>Leave both fields blank to use the SVG size, or enter one side to keep its proportions.</p>
                        {['width', 'height'].map((side) => (
                          <label key={side}>
                            {side === 'width' ? 'Width ' : 'Height '}
                            <input type="number" min="1" max="16384" step="1" value={svgSize[side]}
                              onChange={(event) => setSvgSize({ ...svgSize, [side]: event.target.value })} />
                          </label>
                        ))}
                      </fieldset>
                    )}

                    {/* Convert & Download Buttons */}
                    {selectedFile && selectedConversion && (
                      <div className="button-section button-section-centered">
                        <button
                          onClick={handleConvert}
                          disabled={isConverting || isEditing}
                          className="convert-button"
                          title={isEditing ? 'Save or cancel editing first' : ''}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                            <polyline points="16 3 21 3 21 8"></polyline>
                            <line x1="4" y1="20" x2="21" y2="3"></line>
                            <polyline points="21 16 21 21 16 21"></polyline>
                            <line x1="15" y1="15" x2="21" y2="21"></line>
                            <line x1="4" y1="4" x2="9" y2="9"></line>
                          </svg>
                          {isEditing ? 'Save/Cancel Edit First' : isConverting ? 'Converting...' : 'Convert'}
                        </button>
                        {outputPreview && (
                          <button
                            onClick={handleDownloadConverted}
                            className="convert-button"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                              <polyline points="7 10 12 15 17 10"></polyline>
                              <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                            Download
                          </button>
                        )}
                        {selectedConversion === 'html-pdf' && outputPreview?.type === 'html' && (
                          <button
                            onClick={handlePrintHtml}
                            className="reset-button"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                              <polyline points="6 9 6 2 18 2 18 9"></polyline>
                              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                              <rect x="6" y="14" width="12" height="8"></rect>
                            </svg>
                            Print / PDF
                          </button>
                        )}
                      </div>
                    )}

                    {(/^(Error:|Wrong file type\.)/).test(message) && (
                      <p className="message error" role="alert">{message}</p>
                    )}

                    {/* Full-Width Output Preview */}
                    {outputPreview && (
                      <div className="output-preview-full">
                        <FilePreview preview={outputPreview} label={convertedBlob?.previewTitle || 'Output Preview'} />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Success message removed - output preview is self-explanatory */}

            {/* Output File Preview (after conversion) - Only for file conversions */}

            <FinanceFallbackChart
              enabled={isFinancialCalculator() && !isUnitConversion() &&
                selectedConversion !== 'loan-prepayment' && selectedConversion !== 'screen-recorder' &&
                selectedConversion !== 'video-editor' && selectedConversion !== 'dictionary' &&
                selectedConversion !== 'constitution' && selectedConversion !== 'property-rates'}
              selectedConversion={selectedConversion}
            />
            </Suspense>
          </div>
        )}

        {/* Image View Modal */}
        {showImageModal && inputPreview?.type === 'image' && (
          <div className="image-modal-overlay" onClick={() => setShowImageModal(false)}>
            <div className="image-modal" onClick={(e) => e.stopPropagation()}>
              <div className="image-modal-header">
                <h3 className="image-modal-title">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                  {selectedFile?.name || 'Image Preview'}
                </h3>
                <button onClick={() => setShowImageModal(false)} className="image-modal-close">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div className="image-modal-body">
                <img src={inputPreview.url} alt={selectedFile?.name || 'Preview'} className="image-modal-img" />
              </div>
              <div className="image-modal-footer">
                <span className="image-modal-info">
                  {inputPreview.width && inputPreview.height && `${inputPreview.width} × ${inputPreview.height}`}
                  {selectedFile && ` • ${(selectedFile.size / 1024).toFixed(1)} KB`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* HTML Preview Modal */}
        {htmlPreviewModal && (
          <div className="image-modal-overlay" onClick={() => setHtmlPreviewModal(false)}>
            <div className="image-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', width: '90vw', maxHeight: '85vh' }}>
              <div className="image-modal-header">
                <h3 className="image-modal-title">{pasteFormatLabel} Preview</h3>
                <button onClick={() => setHtmlPreviewModal(false)} className="image-modal-close">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              <div style={{ flex: 1, padding: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
                {selectedConversionInfo?.fromType === 'html' ? (
                  <iframe
                    srcDoc={htmlInput}
                    sandbox="allow-same-origin"
                    style={{
                      width: '100%',
                      flex: 1,
                      minHeight: '400px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      background: '#fff'
                    }}
                    title="HTML Preview"
                  />
                ) : (
                  <pre style={{ flex: 1, margin: 0, overflow: 'auto', whiteSpace: 'pre-wrap' }}>{htmlInput}</pre>
                )}
              </div>
              <div style={{
                padding: '12px 20px',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px'
              }}>
                <button
                  onClick={() => setHtmlPreviewModal(false)}
                  style={{
                    padding: '10px 20px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#f9fafb',
                    color: '#374151',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >Close</button>
                <button
                  onClick={async () => {
                    const fromType = selectedConversionInfo?.fromType || 'txt';
                    const mimeTypes = {
                      html: 'text/html',
                      json: 'application/json',
                      csv: 'text/csv',
                      md: 'text/markdown',
                      yaml: 'application/yaml',
                      xml: 'application/xml',
                      txt: 'text/plain'
                    };
                    const mimeType = mimeTypes[fromType] || 'text/plain';
                    const blob = new Blob([htmlInput], { type: mimeType });
                    const file = new File([blob], `pasted.${fromType}`, { type: mimeType });
                    setSelectedFile(file);
                    setIsSampleFile(false);
                    const preview = await generatePreview(file, fromType);
                    if (selectedConversion === 'html-txt' || fromType === 'txt') {
                      setInputPreview({
                        type: 'text',
                        content: htmlInput,
                        title: `${pasteFormatLabel} Source Preview`
                      });
                    } else {
                      setInputPreview(preview);
                    }
                    setShowHtmlInput(false);
                    setHtmlPreviewModal(false);
                  }}
                  style={{
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '8px',
                    background: '#4b5563',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >Looks Good - Continue</button>
              </div>
            </div>
          </div>
        )}

        <div className="features">
          <div className="feature">
            <h3>100% Private</h3>
            <p>Your data stays yours. Always. Nothing is collected, tracked, or shared.</p>
          </div>
          <div className="feature">
            <h3>Lightning Fast</h3>
            <p>No server uploads. Instant conversions with zero waiting.</p>
          </div>
          <div className="feature">
            <h3>Completely Free</h3>
            <p>No limits, no accounts, no hidden fees. Just convert!</p>
          </div>
        </div>

        {/* Report an Issue Section */}
        <div className="report-issue-section">
          <a
            href={`mailto:baniyasamir333@gmail.com?subject=${encodeURIComponent(`Issue Report - ${selectedToolMeta?.label || 'Home Page'}`)}&body=${encodeURIComponent(`Tool: ${selectedToolMeta?.label || 'Home Page'}\nCategory: ${selectedToolMeta?.detail || 'N/A'}\nURL: ${window.location.href}\n\nDescribe the issue:\n\n\nSteps to reproduce:\n1. \n2. \n3. \n\nExpected behavior:\n\nActual behavior:\n`)}`}
            className="report-issue-link"
          >
            {/* Old mail icon:
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m8 2 1.88 1.88"></path>
              <path d="M14.12 3.88 16 2"></path>
              <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"></path>
              <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"></path>
              <path d="M12 20v-9"></path>
              <path d="M6.53 9C4.6 8.8 3 7.1 3 5"></path>
              <path d="M6 13H2"></path>
              <path d="M3 21c0-2.1 1.7-3.9 3.8-4"></path>
              <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"></path>
              <path d="M22 13h-4"></path>
              <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"></path>
            </svg>
            Report an Issue
          </a>
        </div>

{/* Supported Conversions Section - Commented Out
        <div className="supported-conversions">
          <h2>Supported Conversions</h2>
          <div className="conversion-grid">
            <div className="conversion-category">
              <h3>Text & Documents</h3>
              <ul>
                {textDocConversions.map((conv) => (
                  <li key={conv.key}>
                    <a
                      className="conversion-link"
                      href={buildToolUrl(conv.key)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleToolSelect(conv.key);
                      }}
                    >
                      {conv.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="conversion-category">
              <h3>Data & Spreadsheets</h3>
              <ul>
                {dataConversions.map((conv) => (
                  <li key={conv.key}>
                    <a
                      className="conversion-link"
                      href={buildToolUrl(conv.key)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleToolSelect(conv.key);
                      }}
                    >
                      {conv.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
*/}

        <footer>
          <p>Built with Love • No data collected • Open Source</p>
          <p style={{ fontSize: '0.8rem', marginTop: '4px', opacity: 0.6 }}>Made by S.B.</p>
        </footer>
      </div>

    </div>
  );
}

export default App;
