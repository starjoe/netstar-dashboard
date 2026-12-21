// The Exit Nodes page, its modal and the exit node parts of the peer pages.
export const exitNodesChinese: Readonly<Record<string, string>> = {
  "Route internet traffic through peers in your network. Add more than one peer for high availability and use access control policies to decide who can use each exit node.":
    "通过网络中的设备转发互联网流量。添加多台设备可实现高可用，并通过访问控制策略决定谁可以使用每个出口节点。",
  "Learn more about exit nodes": "了解出口节点",
  "Create New Exit Node": "创建出口节点",
  "It looks like you don't have any exit nodes. Route internet traffic through a peer by adding an exit node.":
    "当前没有出口节点。添加出口节点后，即可通过设备转发互联网流量。",
  "Search by name, peer or group...": "按名称、设备或分组搜索…",
  "Exit node actions": "出口节点操作",
  "Exit node peers": "出口节点设备",
  "Enable {name}": "启用「{name}」",
  "Auto Apply {name}": "自动应用「{name}」",
  "Use {name}": "使用「{name}」",
  "Remove {name}": "移除「{name}」",
  "Metric for {name}": "「{name}」的度量值",
  "Actions for peer {name}": "设备「{name}」的操作",
  "{count} access control policies, configure":
    "{count} 条访问控制策略，点击配置",
  "Configure policies": "配置策略",
  "Add peer": "添加设备",
  "Unknown peer": "未知设备",
  Primary: "主节点",
  "Traffic exits": "流量出口",
  "{exits} in the following {br}countries & regions":
    "{exits}位于以下{br}国家和地区",

  "High availability is {state} for this exit node.":
    "此出口节点已{state}高可用性。",
  "High availability is currently {state} for this exit node.":
    "此出口节点当前{state}高可用性。",
  "You can add more peers to increase the availability of this exit node.":
    "可继续添加设备，进一步提升此出口节点的可用性。",
  "Go ahead and add more peers to enable high availability for this exit node.":
    "添加更多设备，即可为此出口节点启用高可用性。",

  "The exit node was successfully created": "出口节点已创建",
  "The exit node was successfully updated": "出口节点已更新",
  "The exit node was successfully enabled": "出口节点已启用",
  "The exit node was successfully disabled": "出口节点已停用",
  "The exit node was successfully removed": "出口节点已删除",
  "Auto Apply was enabled for the exit node": "已为出口节点启用自动应用",
  "Auto Apply was disabled for the exit node": "已为出口节点停用自动应用",
  "Peer {name} was enabled for the exit node":
    "已在出口节点中启用设备「{name}」",
  "Peer {name} was disabled for the exit node":
    "已在出口节点中停用设备「{name}」",
  "Peer {name} was removed from the exit node":
    "已从出口节点移除设备「{name}」",
  "Creating exit node...": "正在创建出口节点…",
  "Updating exit node...": "正在更新出口节点…",
  "Deleting the exit node...": "正在删除出口节点…",
  "Delete Exit Node {name}": "删除出口节点「{name}」",
  "Remove '{value}'?": "移除「{value}」？",
  "Are you sure you want to delete this exit node and its access control policies? This action cannot be undone.":
    "确定要删除此出口节点及其访问控制策略吗？此操作无法撤销。",
  "Are you sure you want to remove this peer from the exit node? Internet traffic will no longer exit through it.":
    "确定要从出口节点移除此设备吗？互联网流量将不再经由它转发。",

  "Edit Exit Node": "编辑出口节点",
  "Route all internet traffic through one or more peers":
    "通过一台或多台设备转发全部互联网流量",
  "Assign one or more peers that route internet traffic. When you add multiple peers, NetBird enables high availability for this exit node.":
    "指定一台或多台转发互联网流量的设备。添加多台设备后，NetBird 会为此出口节点启用高可用性。",
  "Metric must be between {min} and {max}":
    "度量值必须介于 {min} 和 {max} 之间",
  "This peer is already part of an exit node and cannot be assigned again.":
    "此设备已属于某个出口节点，不能重复分配。",
  "Set an easily identifiable name for your exit node. The NetBird client shows it in the exit node list.":
    "为出口节点设置一个易于识别的名称。NetBird 客户端会在出口节点列表中显示该名称。",
  "e.g., EU Egress": "例如：欧洲出口",
  "Write a short description to add more context to this exit node.":
    "填写简短描述，补充说明此出口节点的用途。",
  "e.g., Internet egress for EU teams through Frankfurt.":
    "例如：欧洲团队经法兰克福访问互联网。",
  "An exit node with this name already exists": "已存在同名的出口节点",
  // The exit node name limit (EXIT_NODE_NAME_MAX_LENGTH) is part of the message.
  "Name must be at most 40 characters": "名称最多 40 个字符",
  "Automatically apply this exit node to the peers that its access control policies allow. This requires NetBird client v0.55.0 or higher.":
    "自动将此出口节点应用到其访问控制策略允许的设备。需要 NetBird 客户端 v0.55.0 或更高版本。",
  "Define which source groups are allowed to use this exit node. You can also restrict access to specific protocols and ports. Without policies, no peer can use this exit node.":
    "指定允许使用此出口节点的来源分组，也可以限制可用的协议和端口。没有策略时，任何设备都无法使用此出口节点。",
  "Without access control policies, no peer can use this exit node. You can also create policies later. Are you sure you want to continue?":
    "没有访问控制策略时，任何设备都无法使用此出口节点。也可以稍后再创建策略。确定要继续吗？",

  "Route internet traffic through this peer. Add it to an exit node, then use access control policies to decide who can use it.":
    "通过此设备转发互联网流量。先将它加入出口节点，再通过访问控制策略决定谁可以使用。",
  "This peer is not part of an exit node": "此设备不属于任何出口节点",
  "Set up an exit node with this peer to route internet traffic through it.":
    "使用此设备配置出口节点，即可通过它转发互联网流量。",
  "This peer also routes internet traffic through network routes set up before exit nodes had their own page.":
    "此设备还通过网络路由转发互联网流量，这些路由是在出口节点页面推出之前配置的。",
  "Route internet traffic through this peer by adding it to a new exit node.":
    "将此设备加入新的出口节点，即可通过它转发互联网流量。",
  "Update NetBird on this peer to v0.36.6 or later to use it as an exit node.":
    "请将此设备上的 NetBird 更新到 v0.36.6 或更高版本，才能将其用作出口节点。",
  "This peer is part of the exit node {name}.":
    "此设备属于出口节点「{name}」。",
  "This peer is part of the exit node {name} (disabled).":
    "此设备属于出口节点「{name}」（已停用）。",
  "It is applied automatically to the peers its policies allow.":
    "它会自动应用到其策略允许的设备。",
  "Peers its policies allow can route their traffic through it.":
    "其策略允许的设备可以通过它转发流量。",
  "This peer is an auto-applied exit node. Traffic from the configured distribution groups will be routed through this peer.":
    "此设备是自动应用的出口节点。来自已配置分发分组的流量将经由此设备转发。",
  "This peer is an exit node. Traffic from the configured distribution groups will be routed through this peer.":
    "此设备是出口节点。来自已配置分发分组的流量将经由此设备转发。",
};
