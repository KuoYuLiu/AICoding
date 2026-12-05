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
    vector<int> a(n);
    for (int &x : a) cin >> x;
    vector<int> cnt(101, 0);
    for (int x : a) cnt[x]++;
    int distinct = 0;
    bool first = true;
    for (int v = 0; v <= 100; v++) {
        if (cnt[v] > 0) distinct++;
        for (int k = 0; k < cnt[v]; k++) {
            cout << (first ? "" : " ") << v;
            first = false;
        }
    }
    cout << "\n" << distinct << "\n";
    return 0;
}
