#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x;
    long long sum = 0;
    cin >> n;
    cout << fixed << setprecision(1);
    for (int i = 1; i <= n; i++) {
        cin >> x;
        sum += x;
        if (i > 1) cout << " ";
        cout << (double)sum / i;
    }
    cout << "\n";
    return 0;
}
