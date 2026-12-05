#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long memo[91];

long long ways(int n) {
    if (n <= 1) return 1;
    if (memo[n] != 0) return memo[n];
    return memo[n] = ways(n - 1) + ways(n - 2);
}

int main() {
    int n;
    cin >> n;
    cout << ways(n) << "\n";
    return 0;
}
