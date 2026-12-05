#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n, x, ok = 0, bad = 0;
    long long sum = 0;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        cin >> x;
        if (x < -50 || x > 60) {
            if (bad == 0) bad = i;
            continue;
        }
        ok++;
        sum += x;
    }
    cout << ok << "\n";
    if (ok == 0) cout << "N/A\n";
    else cout << fixed << setprecision(1) << (double)sum / ok << "\n";
    cout << bad << "\n";
    return 0;
}
