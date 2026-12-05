#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, s, sum = 0, best = -1;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> s;
        sum += s;
        if (s > best) best = s;
    }
    cout << fixed << setprecision(2) << (double)sum / n << " " << best << "\n";
    return 0;
}
