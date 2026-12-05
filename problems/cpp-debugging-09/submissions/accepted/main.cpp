#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n, x;
    long long sum = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        sum += x;
    }
    if (n == 0) cout << "no data\n";
    else cout << fixed << setprecision(2) << (double)sum / n << "\n";
    return 0;
}
