#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    set<long long> s;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        s.insert(x);
    }
    int best = 0;
    long long start = 0;
    for (long long v : s) {
        if (s.count(v - 1)) continue;
        int len = 1;
        while (s.count(v + len)) len++;
        if (len > best) {
            best = len;
            start = v;
        }
    }
    cout << best << " " << start << "\n";
    return 0;
}
