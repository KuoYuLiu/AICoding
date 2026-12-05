#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    string line, w;
    getline(cin, line);
    stringstream ss(line);
    map<string, int> cnt;
    while (ss >> w) cnt[w]++;
    for (auto &p : cnt) cout << p.first << " " << p.second << "\n";
    return 0;
}
