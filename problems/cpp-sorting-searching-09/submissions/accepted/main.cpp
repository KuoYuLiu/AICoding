#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

bool before(const vector<int> &p, const vector<int> &q) {
    if (p[0] != q[0]) return p[0] < q[0];
    return p[1] > q[1];
}

int main() {
    int n;
    cin >> n;
    vector<vector<int>> pts(n, vector<int>(2));
    for (auto &p : pts) cin >> p[0] >> p[1];
    sort(pts.begin(), pts.end(), before);
    for (auto &p : pts) cout << p[0] << " " << p[1] << "\n";
    return 0;
}
