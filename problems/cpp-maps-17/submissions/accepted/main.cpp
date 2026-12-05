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
    long long k, x, s = 0, count = 0;
    cin >> n >> k;
    map<long long, long long> seen;
    seen[0] = 1;
    for (int i = 0; i < n; i++) {
        cin >> x;
        s += x;
        if (seen.count(s - k)) count += seen[s - k];
        seen[s]++;
    }
    cout << count << "\n";
    return 0;
}
