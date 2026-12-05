#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x;
    cin >> n;
    vector<bool> seen(n + 1, false);
    for (int i = 0; i < n - 1; i++) {
        cin >> x;
        seen[x] = true;
    }
    for (int v = 1; v <= n; v++)
        if (!seen[v]) cout << v << "\n";
    return 0;
}
