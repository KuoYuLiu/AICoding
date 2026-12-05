#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int cnt[14] = {0};
    for (int i = 0; i < 5; i++) {
        int x;
        cin >> x;
        cnt[x]++;
    }
    int fours = 0, threes = 0, pairs = 0;
    for (int v = 1; v <= 13; v++) {
        if (cnt[v] == 4) fours++;
        if (cnt[v] == 3) threes++;
        if (cnt[v] == 2) pairs++;
    }
    bool straight = false;
    for (int s = 1; s + 4 <= 13; s++)
        if (cnt[s] && cnt[s + 1] && cnt[s + 2] && cnt[s + 3] && cnt[s + 4]) straight = true;
    string r = fours ? "four" : (threes && pairs) ? "full house" : straight ? "straight" : threes ? "three" : pairs == 2 ? "two pairs" : pairs == 1 ? "pair" : "none";
    cout << r << "\n";
    return 0;
}
