#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n, score;
    string name;
    cin >> n;
    map<string, int> best;
    for (int i = 0; i < n; i++) {
        cin >> name >> score;
        if (!best.count(name) || score > best[name]) best[name] = score;
    }
    for (auto &p : best) cout << p.first << " " << p.second << "\n";
    return 0;
}
