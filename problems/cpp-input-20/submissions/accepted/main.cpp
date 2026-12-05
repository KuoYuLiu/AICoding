#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string line;
    vector<long long> sums;
    long long cur = 0;
    bool inBlock = false;
    while (getline(cin, line)) {
        if (line.empty()) {
            if (inBlock) sums.push_back(cur);
            cur = 0;
            inBlock = false;
        } else {
            cur += stoll(line);
            inBlock = true;
        }
    }
    if (inBlock) sums.push_back(cur);
    int best = 0;
    for (size_t i = 0; i < sums.size(); i++) {
        cout << sums[i] << "\n";
        if (sums[i] > sums[best]) best = i;
    }
    cout << best + 1 << "\n";
    return 0;
}
