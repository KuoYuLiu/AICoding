#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    long long n, best;
    int steps = 0;
    cin >> n;
    best = n;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        best = max(best, n);
        steps++;
    }
    cout << steps << " " << best << "\n";
    return 0;
}
