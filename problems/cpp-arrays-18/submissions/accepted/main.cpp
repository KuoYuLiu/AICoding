#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int n = max(a.size(), b.size());
    vector<int> d(n + 1, 0);
    for (int i = 0; i < n; i++) {
        int x = i < (int)a.size() ? a[a.size() - 1 - i] - '0' : 0;
        int y = i < (int)b.size() ? b[b.size() - 1 - i] - '0' : 0;
        d[i] += x + y;
        d[i + 1] += d[i] / 10;
        d[i] %= 10;
    }
    int top = d[n] > 0 ? n : n - 1;
    for (int i = top; i >= 0; i--) cout << d[i];
    cout << "\n";
    return 0;
}
