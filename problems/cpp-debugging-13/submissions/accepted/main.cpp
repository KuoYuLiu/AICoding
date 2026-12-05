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
    cin >> n >> x;
    int best = x, worst = x;
    for (int i = 1; i < n; i++) {
        cin >> x;
        best = max(best, x);
        worst = min(worst, x);
    }
    cout << best << " " << worst << "\n";
    return 0;
}
