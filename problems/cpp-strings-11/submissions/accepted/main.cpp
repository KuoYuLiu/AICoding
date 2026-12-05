#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int cnt[26] = {0};
    for (char c : s)
        if (isalpha(c)) cnt[tolower(c) - 'a']++;
    for (int i = 0; i < 26; i++)
        if (cnt[i] > 0) cout << char('a' + i) << " " << cnt[i] << "\n";
    return 0;
}
