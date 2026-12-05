#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<int> a(n), b(m), c;
    for (int &x : a) cin >> x;
    for (int &x : b) cin >> x;
    int i = 0, j = 0;
    while (i < n || j < m) {
        if (j >= m || (i < n && a[i] <= b[j])) c.push_back(a[i++]);
        else c.push_back(b[j++]);
    }
    for (size_t k = 0; k < c.size(); k++) cout << c[k] << (k + 1 < c.size() ? " " : "\n");
    return 0;
}
