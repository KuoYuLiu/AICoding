#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<bool> comp(n + 1, false);
    vector<int> primes;
    for (int i = 2; i <= n; i++) {
        if (comp[i]) continue;
        primes.push_back(i);
        for (long long j = (long long)i * i; j <= n; j += i) comp[j] = true;
    }
    int m = primes.size();
    cout << m << "\n";
    for (int i = max(0, m - 5); i < m; i++) cout << primes[i] << (i + 1 < m ? " " : "\n");
    return 0;
}
