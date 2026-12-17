type Input = Tensor Real [4]
type Output = Tensor Real [3]

@network
iris : Input -> Output

@parameter
epsilon : Real

-- The test labels are one-hot vectors: 1 for the right species, 0 otherwise.
advises : Input -> Index 3 -> Bool
advises x i = forall j . j != i => iris x ! i > iris x ! j

robustAround : Input -> Output -> Bool
robustAround point label = forall k . label ! k == 1 =>
  (forall x . (forall f . -epsilon <= x ! f - point ! f <= epsilon) => advises x k)

@parameter(infer=True)
n : Nat

@dataset
testData : Vector Input n

@dataset
testLabels : Vector Output n

@property
robust : Vector Bool n
robust = foreach i . robustAround (testData ! i) (testLabels ! i)
