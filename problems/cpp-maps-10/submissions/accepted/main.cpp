#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    string s;
    cin >> s;
    map<char, int> cnt;
    for (char c : s) cnt[c]++;
    for (size_t i = 0; i < s.size(); i++)
        if (cnt[s[i]] == 1) {
            cout << s[i] << " " << i + 1 << "\n";
            return 0;
        }
    cout << "none\n";
    return 0;
}
