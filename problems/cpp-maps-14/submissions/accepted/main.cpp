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
    map<string, vector<string>> groups;
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    for (auto &g : groups) {
        for (size_t i = 0; i < g.second.size(); i++) cout << (i ? " " : "") << g.second[i];
        cout << "\n";
    }
    return 0;
}
