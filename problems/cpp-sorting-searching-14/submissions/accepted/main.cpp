#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> m(n, vector<int>(3));
    for (int i = 0; i < n; i++) {
        cin >> m[i][1] >> m[i][0];
        m[i][2] = i + 1;
    }
    sort(m.begin(), m.end(), [](const vector<int> &a, const vector<int> &b) {
        if (a[0] != b[0]) return a[0] < b[0];
        return a[2] < b[2];
    });
    vector<int> chosen;
    int end = -1;
    for (auto &x : m)
        if (x[1] >= end) {
            chosen.push_back(x[2]);
            end = x[0];
        }
    cout << chosen.size() << "\n";
    for (size_t i = 0; i < chosen.size(); i++) cout << (i ? " " : "") << chosen[i];
    cout << "\n";
    return 0;
}
