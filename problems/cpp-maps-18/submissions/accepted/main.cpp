#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    map<int, int> cnt;
    for (int i = 0; i < n; i++) {
        cnt[a[i]]++;
        if (i >= k) {
            if (--cnt[a[i - k]] == 0) cnt.erase(a[i - k]);
        }
        if (i >= k - 1) cout << cnt.size() << (i + 1 < n ? " " : "\n");
    }
    return 0;
}
