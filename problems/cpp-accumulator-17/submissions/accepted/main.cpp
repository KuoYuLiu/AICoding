#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    long long x, cur, best;
    cin >> n >> x;
    cur = best = x;
    for (int i = 1; i < n; i++) {
        cin >> x;
        cur = cur > 0 ? cur + x : x;
        if (cur > best) best = cur;
    }
    cout << best << "\n";
    return 0;
}
