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
    long long k, x;
    cin >> n >> k;
    map<long long, int> first;
    for (int j = 1; j <= n; j++) {
        cin >> x;
        if (first.count(k - x)) {
            cout << first[k - x] << " " << j << "\n";
            return 0;
        }
        if (!first.count(x)) first[x] = j;
    }
    cout << "none\n";
    return 0;
}
