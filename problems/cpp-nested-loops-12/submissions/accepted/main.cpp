#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, best = 1, bestCount = 1;
    cin >> n;
    for (int x = 1; x <= n; x++) {
        int c = 0;
        for (int d = 1; d <= x; d++)
            if (x % d == 0) c++;
        if (c > bestCount) {
            best = x;
            bestCount = c;
        }
    }
    cout << best << " " << bestCount << "\n";
    return 0;
}
