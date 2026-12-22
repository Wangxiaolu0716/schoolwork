// ==UserScript==
// @name         智慧职教 SPOC 题库助手（诊断 / 自动作答 / 抓答案）
// @namespace    local.icve.bank.helper
// @version      1.0.2
// @description  智慧职教 zjy2.icve.com.cn：诊断当前页面、按内置/导入题库自动填答（自适应题目与选项乱序）、抓取详情页官方正确答案、导入导出题库 JSON。
// @author       @超级宅王小路
// @match        https://zjy2.icve.com.cn/study/*
// @homepageURL  https://github.com/Wangxiaolu0716/icve-bank-helper
// @supportURL   https://github.com/Wangxiaolu0716/icve-bank-helper/issues
// @updateURL    https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js
// @downloadURL  https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';
  if (window.top !== window) return;

  const VERSION = '1.0.0';
  const PANEL_ID = 'ibh-panel';
  const USER_BANK_KEY = 'icveBankHelper.userBank.v1';
  const POS_KEY = 'icveBankHelper.panelPos.v1';
  const BUILTIN_BANK = [{"id":"C845B2EA-73E7-4D11-ADDB-A5C10809B652","source":"复习题1","type":"单选题","stem":"“工业互联网”这一概念最早由哪家企业提出？","options":[{"key":"A","text":"通用电气"},{"key":"B","text":"西门子"},{"key":"C","text":"博世"},{"key":"D","text":"蒂森克虏伯"}],"answer":"A","answerTexts":["通用电气"],"explanation":"2012年美国通用电气（GE）提出工业互联网概念，并打造了全球第一个工业互联网平台Predix。","stemKey":"工业互联网这一概念最早由哪家企业提出"},{"id":"8F24D640-4458-4FC4-8B32-2474C7B2EF49","source":"复习题1","type":"单选题","stem":"工业现场总线的主要缺点是（　）。","options":[{"key":"A","text":"实时性差"},{"key":"B","text":"传输速率低和标准化差"},{"key":"C","text":"抗干扰能力弱"},{"key":"D","text":"安全性低"}],"answer":"B","answerTexts":["传输速率低和标准化差"],"explanation":"工业现场总线具有实时性、安全性和可靠性高等优点，但主要缺点是传输速率低和标准化差。","stemKey":"工业现场总线的主要缺点是"},{"id":"64E6067A-BF2C-454C-BD23-E7EFC679438F","source":"复习题1","type":"单选题","stem":"第三次工业革命发生的时间是（　）。","options":[{"key":"A","text":"18世纪60年代"},{"key":"B","text":"19世纪70年代"},{"key":"C","text":"20世纪四五十年代"},{"key":"D","text":"20世纪90年代"}],"answer":"C","answerTexts":["20世纪四五十年代"],"explanation":"第三次工业革命发生在20世纪四五十年代，以空间技术、原子能技术和电子计算机技术的应用为代表。","stemKey":"第三次工业革命发生的时间是"},{"id":"8405DAE7-8F91-49AC-B808-AE044740205D","source":"复习题1","type":"单选题","stem":"与中国两化融合强调的集成相比，德国工业互联网增加了（　）。","options":[{"key":"A","text":"纵向集成"},{"key":"B","text":"横向集成"},{"key":"C","text":"端到端集成"},{"key":"D","text":"综合集成"}],"answer":"C","answerTexts":["端到端集成"],"explanation":"中国两化融合强调企业间和企业内部的集成，德国工业互联网在此之外增加了端到端集成。","stemKey":"与中国两化融合强调的集成相比德国工业互联网增加了"},{"id":"66D0A69A-2415-4F6F-88ED-04DB05839A0A","source":"复习题1","type":"单选题","stem":"电子计算机的发明和广泛使用使“三A”革命成为可能，“三A”不包括（　）。","options":[{"key":"A","text":"生产自动化"},{"key":"B","text":"办公自动化"},{"key":"C","text":"家庭生活自动化"},{"key":"D","text":"军事自动化"}],"answer":"D","answerTexts":["军事自动化"],"explanation":"“三A”革命指生产的自动化、办公的自动化和家庭生活的自动化。","stemKey":"电子计算机的发明和广泛使用使三a革命成为可能三a不包括"},{"id":"8A408FCE-A732-48AC-ADD1-6AE633FB2DD0","source":"复习题1","type":"单选题","stem":"工业互联网体系架构由（　）三部分组成。","options":[{"key":"A","text":"网络、平台、安全"},{"key":"B","text":"网络、产业、运营"},{"key":"C","text":"平台、数据、智慧"},{"key":"D","text":"安全、标准、产业"}],"answer":"A","answerTexts":["网络、平台、安全"],"explanation":"2020年4月中国工业互联网产业联盟发布的《工业互联网体系架构（2.0版）》指出，工业互联网架构由网络、平台和安全三部分组成。","stemKey":"工业互联网体系架构由三部分组成"},{"id":"5DE1FC65-450D-48BA-A7C9-48BDD82C2B8D","source":"复习题1","type":"单选题","stem":"工业互联网是互联网从消费领域向生产领域、从虚拟经济向实体经济拓展的（　）。","options":[{"key":"A","text":"核心载体"},{"key":"B","text":"唯一平台"},{"key":"C","text":"技术标准"},{"key":"D","text":"通信协议"}],"answer":"A","answerTexts":["核心载体"],"explanation":"工业互联网是新一代信息技术与制造业深度融合所形成的新兴业态和应用模式，是互联网向生产领域、向实体经济拓展的核心载体。","stemKey":"工业互联网是互联网从消费领域向生产领域从虚拟经济向实体经济拓展的"},{"id":"AEFB0F23-752D-4C56-9506-710C62C888F9","source":"复习题1","type":"单选题","stem":"横向集成主要是指（　）。","options":[{"key":"A","text":"企业内部各环节的整合"},{"key":"B","text":"企业之间通过价值链和信息网络实现无缝合作"},{"key":"C","text":"产品全生命周期的整合"},{"key":"D","text":"设备与设备的互联"}],"answer":"B","answerTexts":["企业之间通过价值链和信息网络实现无缝合作"],"explanation":"横向集成是企业之间通过价值链和信息网络实现无缝合作，整合产品开发、生产制造和运营控制等环节的信息与业务。","stemKey":"横向集成主要是指"},{"id":"57CE3D7D-7D3C-4E3D-82F8-F7C31F83E2CA","source":"复习题1","type":"单选题","stem":"2014年3月共同发起成立美国工业互联网联盟（IIC）的企业不包括（　）。","options":[{"key":"A","text":"通用电气"},{"key":"B","text":"AT&T"},{"key":"C","text":"思科"},{"key":"D","text":"西门子"}],"answer":"D","answerTexts":["西门子"],"explanation":"IIC由GE与AT&T、思科、IBM、英特尔于2014年3月成立，西门子不属于发起企业。","stemKey":"2014年3月共同发起成立美国工业互联网联盟iic的企业不包括"},{"id":"BDB67EFD-0D4F-41F3-ABA2-A9F395150C73","source":"复习题1","type":"单选题","stem":"下列不属于企业内网技术的是（　）。","options":[{"key":"A","text":"工业现场总线"},{"key":"B","text":"工业以太网"},{"key":"C","text":"时间敏感网络"},{"key":"D","text":"软件定义广域网"}],"answer":"D","answerTexts":["软件定义广域网"],"explanation":"企业内网一般包括工业现场总线、工业以太网、时间敏感网络、无线网络技术等，SD-WAN属于企业外网技术。","stemKey":"下列不属于企业内网技术的是"},{"id":"2DD83D52-197D-4AFB-BF84-ED140C2ACE26","source":"复习题1","type":"单选题","stem":"海尔张瑞敏提出的工业互联网时代管理理念是（　）。","options":[{"key":"A","text":"没有边界的企业、没有管理的组织、没有中心的供应链"},{"key":"B","text":"科层制管理"},{"key":"C","text":"精益生产"},{"key":"D","text":"六西格玛管理"}],"answer":"A","answerTexts":["没有边界的企业、没有管理的组织、没有中心的供应链"],"explanation":"张瑞敏提出“没有边界的企业、没有管理的组织、没有中心的供应链”的新管理理念。","stemKey":"海尔张瑞敏提出的工业互联网时代管理理念是"},{"id":"7514130C-4E9E-4C30-9581-B82CF1053E1C","source":"复习题1","type":"单选题","stem":"1765年发明“珍妮纺纱机”、揭开工业革命序幕的是（　）。","options":[{"key":"A","text":"凯伊"},{"key":"B","text":"哈格里夫斯"},{"key":"C","text":"阿克莱特"},{"key":"D","text":"瓦特"}],"answer":"B","answerTexts":["哈格里夫斯"],"explanation":"1765年英国工人哈格里夫斯发明“珍妮纺纱机”，大幅增加棉纱产量，揭开了工业革命的序幕。","stemKey":"1765年发明珍妮纺纱机揭开工业革命序幕的是"},{"id":"BE3E59B8-0D94-4932-99A0-666AB4C3AEA3","source":"复习题1","type":"单选题","stem":"下列不属于工业互联网特征的是（　）。","options":[{"key":"A","text":"互联"},{"key":"B","text":"集成"},{"key":"C","text":"数据"},{"key":"D","text":"实时"}],"answer":"D","answerTexts":["实时"],"explanation":"工业互联网的特征是互联、集成、数据、创新和转型，“实时”不在其列。","stemKey":"下列不属于工业互联网特征的是"},{"id":"686EAAF1-F398-4421-83BD-CD0EB9066A97","source":"复习题1","type":"单选题","stem":"CPS的中文含义是（　）。","options":[{"key":"A","text":"中央处理系统"},{"key":"B","text":"信息物理系统"},{"key":"C","text":"控制电源"},{"key":"D","text":"路径受控系统"}],"answer":"B","answerTexts":["信息物理系统"],"explanation":"CPS即Cyber-Physical System，中文为信息物理系统，通过计算、通信、控制、远程协调和自治实现虚拟世界与物理世界的连接。","stemKey":"cps的中文含义是"},{"id":"CC8CA1BC-7461-4026-830A-3071F334FF44","source":"复习题1","type":"单选题","stem":"德国“工业4.0”战略提出的八个领域重点任务中，处于核心地位的是（　）。","options":[{"key":"A","text":"建设工业宽带网络基础设施"},{"key":"B","text":"重新设计工作岗位与内容"},{"key":"C","text":"建立法规和监管机制"},{"key":"D","text":"提高各类资源运用效率"}],"answer":"A","answerTexts":["建设工业宽带网络基础设施"],"explanation":"八个领域重点任务中，建设工业宽带网络基础设施是核心，是工业互联网发展的支撑。","stemKey":"德国工业40战略提出的八个领域重点任务中处于核心地位的是"},{"id":"892E64AE-CFC2-4726-9CBE-154A1F447022","source":"复习题1","type":"单选题","stem":"GE在2012年发布的白皮书名称是（　）。","options":[{"key":"A","text":"《工业互联网：打破智慧与机器的界限》"},{"key":"B","text":"《工业互联网平台白皮书》"},{"key":"C","text":"《工业互联网标准体系》"},{"key":"D","text":"《中国数字经济发展白皮书》"}],"answer":"A","answerTexts":["《工业互联网：打破智慧与机器的界限》"],"explanation":"GE于2012年发表《工业互联网：打破智慧与机器的界限》白皮书，提出1%效率提升可带来巨大经济效益。","stemKey":"ge在2012年发布的白皮书名称是"},{"id":"956A140D-7F44-4527-ADC3-8047F97E19CF","source":"复习题1","type":"单选题","stem":"第二次工业革命的时间是（　）。","options":[{"key":"A","text":"18世纪60年代至19世纪40年代"},{"key":"B","text":"19世纪70年代至20世纪初"},{"key":"C","text":"20世纪四五十年代"},{"key":"D","text":"21世纪初"}],"answer":"B","answerTexts":["19世纪70年代至20世纪初"],"explanation":"第二次工业革命发生在19世纪70年代至20世纪初，人类由此跨入电气时代。","stemKey":"第二次工业革命的时间是"},{"id":"5AFC895B-EFEB-4477-AC87-CB48AA575C4B","source":"复习题1","type":"单选题","stem":"AII的全称是（　）。","options":[{"key":"A","text":"美国工业互联网联盟"},{"key":"B","text":"中国工业互联网产业联盟"},{"key":"C","text":"德国“工业4.0平台”"},{"key":"D","text":"英国工业互联网联盟"}],"answer":"B","answerTexts":["中国工业互联网产业联盟"],"explanation":"AII即中国工业互联网产业联盟，2016年2月1日成立。","stemKey":"aii的全称是"},{"id":"C49C4431-2490-4CA7-8119-7A542FC4DC6C","source":"复习题1","type":"单选题","stem":"纵向集成主要是指（　）。","options":[{"key":"A","text":"企业内部信息流、资金流和物流的整合"},{"key":"B","text":"企业之间的价值链整合"},{"key":"C","text":"供应商与客户的整合"},{"key":"D","text":"政府与企业的整合"}],"answer":"A","answerTexts":["企业内部信息流、资金流和物流的整合"],"explanation":"纵向集成是企业内部信息流、资金流和物流的整合，覆盖产品全生命周期各环节，是企业信息化各发展阶段的里程碑。","stemKey":"纵向集成主要是指"},{"id":"17905883-4955-4C8D-ADC7-7AF366AF9346","source":"复习题1","type":"单选题","stem":"下列不属于工业互联网“互联”内涵的是（　）。","options":[{"key":"A","text":"互联生产设备"},{"key":"B","text":"互联设备和产品"},{"key":"C","text":"互联虚拟和现实"},{"key":"D","text":"互联消费金融"}],"answer":"D","answerTexts":["互联消费金融"],"explanation":"互联包括生产设备互联、设备和产品互联、虚拟和现实互联以及万物互联，不包括互联消费金融。","stemKey":"下列不属于工业互联网互联内涵的是"},{"id":"41B64C91-F6C1-484B-8D9D-E7F15167A19C","source":"复习题1","type":"单选题","stem":"我国部署全面推进制造强国战略的首个十年行动纲领是（　）。","options":[{"key":"A","text":"《中国制造2025》"},{"key":"B","text":"《工业互联网平台白皮书（2019年）》"},{"key":"C","text":"《工业互联网标准体系（版本2.0）》"},{"key":"D","text":"《关于深化“互联网+先进制造业”发展工业互联网的指导意见》"}],"answer":"A","answerTexts":["《中国制造2025》"],"explanation":"2015年5月19日国务院印发《中国制造2025》，是我国实现制造强国战略首个十年的行动纲领，明确智能制造是重点方向。","stemKey":"我国部署全面推进制造强国战略的首个十年行动纲领是"},{"id":"8894D07E-E906-489C-B403-2942A26D066A","source":"复习题1","type":"单选题","stem":"工业4.0是以（　）为主导的第四次工业革命。","options":[{"key":"A","text":"机械化"},{"key":"B","text":"电气化"},{"key":"C","text":"自动化"},{"key":"D","text":"智能化"}],"answer":"D","answerTexts":["智能化"],"explanation":"德国学术界和产业界认为“工业4.0”是以智能制造（智能化）为主导的第四次工业革命。","stemKey":"工业40是以为主导的第四次工业革命"},{"id":"693553E3-436B-414E-A039-877975B1E226","source":"复习题1","type":"单选题","stem":"工业互联网的本质是（　）。","options":[{"key":"A","text":"提高企业、行业乃至整个国家的竞争力"},{"key":"B","text":"推广互联网技术"},{"key":"C","text":"建设通信网络"},{"key":"D","text":"销售工业软件"}],"answer":"A","answerTexts":["提高企业、行业乃至整个国家的竞争力"],"explanation":"工业互联网不是为技术而技术，其本质是提高企业、行业乃至整个国家的竞争力。","stemKey":"工业互联网的本质是"},{"id":"286C928B-F504-4E76-B5FC-9105C62E3695","source":"复习题1","type":"单选题","stem":"工业3.0的起点是1969年第一台可编程逻辑控制器（　）的使用。","options":[{"key":"A","text":"Modicon084"},{"key":"B","text":"IBM5150"},{"key":"C","text":"ARPANET"},{"key":"D","text":"Predix"}],"answer":"A","answerTexts":["Modicon084"],"explanation":"工业互联网工作组认为工业3.0的起点是1969年第一台Modicon084可编程逻辑控制器的使用。","stemKey":"工业30的起点是1969年第一台可编程逻辑控制器的使用"},{"id":"5CFFE9D3-A1AE-4AE6-ACA5-F53B051A9439","source":"复习题1","type":"单选题","stem":"工业互联网中的价值链数据主要来自（　）。","options":[{"key":"A","text":"客户、供应商和合作伙伴"},{"key":"B","text":"生产现场设备"},{"key":"C","text":"产品内置传感器"},{"key":"D","text":"宏观经济统计"}],"answer":"A","answerTexts":["客户、供应商和合作伙伴"],"explanation":"价值链数据包括来自客户、供应商和合作伙伴的数据，是工业互联网四类数据之一。","stemKey":"工业互联网中的价值链数据主要来自"},{"id":"CE347A0C-3F83-44D4-9BD4-06FE4E80E11D","source":"复习题1","type":"单选题","stem":"全球第一个工业互联网平台是（　）。","options":[{"key":"A","text":"Predix"},{"key":"B","text":"MindSphere"},{"key":"C","text":"ThingWorx"},{"key":"D","text":"COSMOPlat"}],"answer":"A","answerTexts":["Predix"],"explanation":"通用电气打造的Predix是全球第一个工业互联网平台，构建了智能设备、智能采集、智能分析、智能决策的数字化环境。","stemKey":"全球第一个工业互联网平台是"},{"id":"57023B4A-2F81-4631-89D7-4646FE6F706D","source":"复习题1","type":"单选题","stem":"1957年发射世界上第一颗人造地球卫星的国家是（　）。","options":[{"key":"A","text":"美国"},{"key":"B","text":"苏联"},{"key":"C","text":"中国"},{"key":"D","text":"德国"}],"answer":"B","answerTexts":["苏联"],"explanation":"1957年苏联发射世界上第一颗人造地球卫星，开创了空间技术发展的新纪元。","stemKey":"1957年发射世界上第一颗人造地球卫星的国家是"},{"id":"306AAFF1-4888-468D-B6B3-01E5629D1120","source":"复习题1","type":"单选题","stem":"1866年发明发电机、使电力开始用于带动机器的是（　）。","options":[{"key":"A","text":"西门子"},{"key":"B","text":"格拉姆"},{"key":"C","text":"爱迪生"},{"key":"D","text":"贝尔"}],"answer":"A","answerTexts":["西门子"],"explanation":"1866年德国科学家西门子发明发电机，1870年比利时人格拉姆发明电动机，电力成为补充和取代蒸汽动力的新能源。","stemKey":"1866年发明发电机使电力开始用于带动机器的是"},{"id":"68E4AFC7-7275-42CD-9CA0-11F6951A37E0","source":"复习题1","type":"单选题","stem":"工业互联网标准体系包括（　）三大类标准。","options":[{"key":"A","text":"基础共性、总体、应用"},{"key":"B","text":"网络、平台、安全"},{"key":"C","text":"国家、行业、企业"},{"key":"D","text":"技术、管理、服务"}],"answer":"A","answerTexts":["基础共性、总体、应用"],"explanation":"工业互联网标准体系包括基础共性标准、总体标准和应用标准三大类。","stemKey":"工业互联网标准体系包括三大类标准"},{"id":"697A0B36-A0AE-47EF-8CE0-AA83F9A81B2E","source":"复习题1","type":"单选题","stem":"MQTT是一种基于（　）模式的轻量级通信协议。","options":[{"key":"A","text":"客户端/服务器"},{"key":"B","text":"发布/订阅"},{"key":"C","text":"广播"},{"key":"D","text":"轮询"}],"answer":"B","answerTexts":["发布/订阅"],"explanation":"MQTT是基于发布/订阅模式的轻量级通信协议，建立在TCP/IP协议之上，可用很少的代码和有限带宽提供实时可靠的消息服务。","stemKey":"mqtt是一种基于模式的轻量级通信协议"},{"id":"E3477CB4-A892-4020-AE52-26764B581C2F","source":"复习题1","type":"单选题","stem":"EPC编码结构由头部、EPC管理代码、对象类别和（　）组成。","options":[{"key":"A","text":"校验码"},{"key":"B","text":"时间戳"},{"key":"C","text":"序列号"},{"key":"D","text":"地址码"}],"answer":"C","answerTexts":["序列号"],"explanation":"EPC为96位二进制编码结构，由头部（8bit）、EPC管理代码（28bit）、对象类别（24bit）和序列号（36bit）组成。","stemKey":"epc编码结构由头部epc管理代码对象类别和组成"},{"id":"8C1E50AF-1B90-4361-B7D8-E96BF531254F","source":"复习题1","type":"单选题","stem":"YANG是一种（　）。","options":[{"key":"A","text":"工业总线协议"},{"key":"B","text":"实时操作系统"},{"key":"C","text":"数据建模语言"},{"key":"D","text":"加密算法"}],"answer":"C","answerTexts":["数据建模语言"],"explanation":"YANG是一种数据建模语言，用于定义网络管理协议（如NETCONF）传输的数据，其数据模型具有树结构。","stemKey":"yang是一种"},{"id":"F98C4B17-8DC1-4F09-AFDD-58FBDAD5A5AE","source":"复习题1","type":"单选题","stem":"工业互联网平台参考架构由（　）构成。","options":[{"key":"A","text":"边缘层、平台层、应用层"},{"key":"B","text":"感知层、网络层、应用层"},{"key":"C","text":"IaaS层、PaaS层、SaaS层"},{"key":"D","text":"设备层、控制层、管理层"}],"answer":"A","answerTexts":["边缘层、平台层、应用层"],"explanation":"工业互联网平台参考架构包括边缘层、平台层（工业PaaS）和应用层（工业App）。","stemKey":"工业互联网平台参考架构由构成"},{"id":"7B9DC169-6F60-49F4-A689-DAF2142B7FBB","source":"复习题1","type":"单选题","stem":"我国工业互联网安全框架主要包括（　）三个维度。","options":[{"key":"A","text":"设备、网络、平台"},{"key":"B","text":"技术、管理、运营"},{"key":"C","text":"保护对象、防护措施、安全管理"},{"key":"D","text":"感知、传输、应用"}],"answer":"C","answerTexts":["保护对象、防护措施、安全管理"],"explanation":"我国工业互联网安全框架主要包括防护对象、防护措施和安全管理三个维度。","stemKey":"我国工业互联网安全框架主要包括三个维度"},{"id":"B36AAB9D-0AF7-4B21-9D13-C46652055A1C","source":"复习题1","type":"单选题","stem":"时间敏感网络（TSN）是基于（　）的高质量实时传输网络。","options":[{"key":"A","text":"工业现场总线"},{"key":"B","text":"标准以太网"},{"key":"C","text":"ATM网络"},{"key":"D","text":"卫星通信网"}],"answer":"B","answerTexts":["标准以太网"],"explanation":"TSN基于标准以太网，通过时间同步、数据调度、负载整形等机制保证时间敏感数据的实时、高效、稳定和安全传输。","stemKey":"时间敏感网络tsn是基于的高质量实时传输网络"},{"id":"BD05AD4D-CB0B-414B-BD43-1FFF47F53325","source":"复习题1","type":"单选题","stem":"下列属于主动防御技术的是（　）。","options":[{"key":"A","text":"防病毒网关"},{"key":"B","text":"蜜罐技术"},{"key":"C","text":"静态代码扫描"},{"key":"D","text":"灾难恢复"}],"answer":"B","answerTexts":["蜜罐技术"],"explanation":"主动防御技术包括访问控制、数据加密、沙箱技术、蜜罐技术、入侵防御（IPS）、漏洞扫描、审计跟踪等，蜜罐属于典型的主动防御手段。","stemKey":"下列属于主动防御技术的是"},{"id":"699C9308-51A8-4E21-8A25-B0B4945ADE63","source":"复习题1","type":"单选题","stem":"确定性网络（DetNet）工作组由（　）于2015年成立。","options":[{"key":"A","text":"IEEE"},{"key":"B","text":"ISO"},{"key":"C","text":"IETF"},{"key":"D","text":"3GPP"}],"answer":"C","answerTexts":["IETF"],"explanation":"2015年互联网工程任务组（IETF）成立确定性网络（DetNet）工作组，致力于将TSN的第二层技术扩展到第三层。","stemKey":"确定性网络detnet工作组由于2015年成立"},{"id":"635D9996-9BAD-4836-9EDA-08700D75F378","source":"复习题1","type":"单选题","stem":"P2DR模型包括（　）三个阶段。","options":[{"key":"A","text":"预防、隔离、恢复"},{"key":"B","text":"保护、检测、响应"},{"key":"C","text":"识别、加固、审计"},{"key":"D","text":"评估、监控、处置"}],"answer":"B","answerTexts":["保护、检测、响应"],"explanation":"P2DR模型包括保护、检测和响应三个阶段，以安全策略为核心，构成完整、动态的安全循环。","stemKey":"p2dr模型包括三个阶段"},{"id":"5A5E6499-8928-4833-B346-C72122F99BBA","source":"复习题1","type":"单选题","stem":"2008年成为国际电工委员会批准的第一个工业无线标准的是（　）。","options":[{"key":"A","text":"ZigBee"},{"key":"B","text":"6LoWPAN"},{"key":"C","text":"无线HART"},{"key":"D","text":"Wi-Fi 6"}],"answer":"C","answerTexts":["无线HART"],"explanation":"2008年9月ABB等公司发布的无线HART标准成为IEC批准的第一个工业无线标准，此后ISA-100.11a和WIA-PA也相继成为IEC认可的工业无线标准。","stemKey":"2008年成为国际电工委员会批准的第一个工业无线标准的是"},{"id":"5178B7A3-C980-4B04-8924-B51251AB16A4","source":"复习题1","type":"单选题","stem":"工业互联网平台层（工业PaaS）在平台中的地位相当于（　）。","options":[{"key":"A","text":"数据仓库"},{"key":"B","text":"通信网关"},{"key":"C","text":"展示门户"},{"key":"D","text":"操作系统"}],"answer":"D","answerTexts":["操作系统"],"explanation":"平台层是工业互联网平台的核心，其状态相当于工业互联网的操作系统。","stemKey":"工业互联网平台层工业paas在平台中的地位相当于"},{"id":"7C2D602D-5CD8-4C0A-9D05-A82B6044A57E","source":"复习题1","type":"单选题","stem":"Handle系统由非营利国际组织（　）管理。","options":[{"key":"A","text":"ISO"},{"key":"B","text":"GS1"},{"key":"C","text":"IEC"},{"key":"D","text":"DONA"}],"answer":"D","answerTexts":["DONA"],"explanation":"Handle系统是由非营利国际组织DONA管理的全球分布式系统，DONA在全球建立了10个根节点MPA。","stemKey":"handle系统由非营利国际组织管理"},{"id":"0BA705B0-C561-448C-9023-B33E30C3EBE4","source":"复习题1","type":"单选题","stem":"OID是由（　）联合提出的标识机制。","options":[{"key":"A","text":"ISO/IEC和ITU-T"},{"key":"B","text":"IETF和W3C"},{"key":"C","text":"IEEE和3GPP"},{"key":"D","text":"GS1和DONA"}],"answer":"A","answerTexts":["ISO/IEC和ITU-T"],"explanation":"对象标识符（OID）由ISO/IEC和ITU-T两大国际标准化组织联合提出，采用分层树形结构对对象进行全球无歧义、唯一命名。","stemKey":"oid是由联合提出的标识机制"},{"id":"B7CD114C-7EF4-4BEC-8FDC-25584BB4B4C5","source":"复习题1","type":"单选题","stem":"OSI安全体系结构定义了（　）种安全服务和八种安全机制。","options":[{"key":"A","text":"五"},{"key":"B","text":"六"},{"key":"C","text":"七"},{"key":"D","text":"八"}],"answer":"A","answerTexts":["五"],"explanation":"OSI安全架构定义了五种安全服务（认证、访问控制、数据完整性、数据保密、不可抵赖）和八种安全机制。","stemKey":"osi安全体系结构定义了种安全服务和八种安全机制"},{"id":"961E1F7E-CB0F-4FCD-A47F-1F9827A58763","source":"复习题1","type":"单选题","stem":"TSN网络通过（　）标准实现整个网络的时间同步。","options":[{"key":"A","text":"IEEE 802.1AS"},{"key":"B","text":"IEEE 802.1Qbv"},{"key":"C","text":"IEEE 802.1CB"},{"key":"D","text":"IEEE 802.1Qcc"}],"answer":"A","answerTexts":["IEEE 802.1AS"],"explanation":"TSN网络通过IEEE 802.1AS标准同步整个网络，该标准使用IEEE 1588-2008通用精确时间协议的专用配置文件。","stemKey":"tsn网络通过标准实现整个网络的时间同步"},{"id":"AFD0A522-727F-4358-98A4-20AA47B273C5","source":"复习题1","type":"单选题","stem":"HTTP协议基于（　）模式。","options":[{"key":"A","text":"客户端/服务器"},{"key":"B","text":"发布/订阅"},{"key":"C","text":"主从"},{"key":"D","text":"对等"}],"answer":"A","answerTexts":["客户端/服务器"],"explanation":"HTTP协议基于“客户端/服务器”模式，一个完整的HTTP连接由客户端、服务器和若干网络代理组成。","stemKey":"http协议基于模式"},{"id":"46B8902A-F214-4460-9FD9-97D176C12886","source":"复习题1","type":"单选题","stem":"Ecode标识体系是（　）自主研发的物联网标识编码技术。","options":[{"key":"A","text":"美国"},{"key":"B","text":"中国"},{"key":"C","text":"德国"},{"key":"D","text":"日本"}],"answer":"B","answerTexts":["中国"],"explanation":"Ecode是中国自主开发的一套物联网识别编码技术，遵循唯一性、兼容性、可扩展性、安全性和实用性原则。","stemKey":"ecode标识体系是自主研发的物联网标识编码技术"},{"id":"4E1B128F-4BAB-42CE-872F-BB5ECB67093D","source":"复习题1","type":"单选题","stem":"软件定义网络（SDN）的主要创新在于（　）。","options":[{"key":"A","text":"控制平面与转发平面分离"},{"key":"B","text":"提高链路带宽"},{"key":"C","text":"增加网络节点数量"},{"key":"D","text":"统一物理接口标准"}],"answer":"A","answerTexts":["控制平面与转发平面分离"],"explanation":"SDN的主要创新是将控制平面与转发平面分离，以集中控制方式对网络行为进行编程。","stemKey":"软件定义网络sdn的主要创新在于"},{"id":"93FE2B1B-4ADC-4506-8CE2-B9AD10896747","source":"复习题1","type":"单选题","stem":"SD-WAN是通过将SDN技术应用于（　）场景形成的服务。","options":[{"key":"A","text":"局域网"},{"key":"B","text":"个域网"},{"key":"C","text":"城域网"},{"key":"D","text":"广域网"}],"answer":"D","answerTexts":["广域网"],"explanation":"SD-WAN（软件定义广域网）通过将SDN技术应用于广域网场景，连接广泛地理区域内的企业网络、数据中心、互联网应用和云服务。","stemKey":"sdwan是通过将sdn技术应用于场景形成的服务"},{"id":"33D21F3C-D323-401E-AD1B-80F44B7E4F78","source":"复习题1","type":"单选题","stem":"窄带物联网（NB-IoT）是3GPP在（　）中引入的新一代蜂窝物联网技术。","options":[{"key":"A","text":"第11版"},{"key":"B","text":"第13版"},{"key":"C","text":"第15版"},{"key":"D","text":"第17版"}],"answer":"B","answerTexts":["第13版"],"explanation":"NB-IoT是3GPP在第13版中引入的新一代蜂窝式物联网技术，具有低功耗、宽覆盖、低成本、大连接的特点。","stemKey":"窄带物联网nbiot是3gpp在中引入的新一代蜂窝物联网技术"},{"id":"D15E749A-201B-4805-9098-E148040E365F","source":"复习题1","type":"单选题","stem":"TSN中作为核心组件之一的时间感知调度器（TAS）由（　）标准提出。","options":[{"key":"A","text":"IEEE 802.1AS"},{"key":"B","text":"IEEE 802.1Qbv"},{"key":"C","text":"IEEE 802.1CB"},{"key":"D","text":"IEEE 802.1Qci"}],"answer":"B","answerTexts":["IEEE 802.1Qbv"],"explanation":"IEEE 802.1Qbv提出时间感知调度器（TAS），首次根据传输时间对传统以太网帧的数据传输进行优先级排序。","stemKey":"tsn中作为核心组件之一的时间感知调度器tas由标准提出"},{"id":"3B5AB917-E488-4B60-BA88-B484B98D7989","source":"复习题1","type":"单选题","stem":"OTN主要用于（　）的场景。","options":[{"key":"A","text":"局域网内部互联"},{"key":"B","text":"现场设备接入"},{"key":"C","text":"长距离传输和大带宽业务"},{"key":"D","text":"低功耗广域覆盖"}],"answer":"C","answerTexts":["长距离传输和大带宽业务"],"explanation":"OTN主要用于长距离传输、大带宽业务和易于管理的统一传输平台场景，调度粒度达到Gbps的业务应优先考虑OTN。","stemKey":"otn主要用于的场景"},{"id":"7AE56AE2-0BB8-4542-A0CE-D8F33716083F","source":"复习题1","type":"单选题","stem":"EtherCAT属于（　）工业以太网技术。","options":[{"key":"A","text":"标准TCP/IP和以太网"},{"key":"B","text":"标准以太网"},{"key":"C","text":"非标准以太网"},{"key":"D","text":"工业现场总线"}],"answer":"C","answerTexts":["非标准以太网"],"explanation":"EtherCAT是非标准以太网的代表性技术，与SERCOS III、Profinet IRT同属一类。","stemKey":"ethercat属于工业以太网技术"},{"id":"6988FE91-C30F-4224-B921-3F1FA2EB447F","source":"复习题1","type":"单选题","stem":"智能化生产模式的关键环节不包括（　）。","options":[{"key":"A","text":"设备互联"},{"key":"B","text":"过程集成"},{"key":"C","text":"实时数据分析和制造控制"},{"key":"D","text":"门店零售"}],"answer":"D","answerTexts":["门店零售"],"explanation":"智能化生产需注重设备互联、过程集成、实时数据分析和制造控制等关键环节的创新应用，不包括门店零售。","stemKey":"智能化生产模式的关键环节不包括"},{"id":"B152634A-2D6D-4046-9500-ABB1DAAE8B22","source":"复习题1","type":"单选题","stem":"MPLS是一种工作在第（　）层的电信网络路由技术。","options":[{"key":"A","text":"2"},{"key":"B","text":"2.5"},{"key":"C","text":"3"},{"key":"D","text":"4"}],"answer":"B","answerTexts":["2.5"],"explanation":"多协议标签交换（MPLS）是一种工作在第2.5层的电信网络路由技术，基于最短路径识别实现节点到节点的数据转发。","stemKey":"mpls是一种工作在第层的电信网络路由技术"},{"id":"44199653-900B-40E7-9824-106AA67A9429","source":"复习题1","type":"单选题","stem":"工业以太网三类实现方式中，实时性和可靠性最高的是（　）。","options":[{"key":"A","text":"标准TCP/IP和以太网"},{"key":"B","text":"标准以太网"},{"key":"C","text":"非标准以太网"},{"key":"D","text":"三者相同"}],"answer":"C","answerTexts":["非标准以太网"],"explanation":"非标准以太网修改了标准以太网层，最大化网络的实时性和可靠性，代表技术有EtherCAT、SERCOS III和Profinet IRT。","stemKey":"工业以太网三类实现方式中实时性和可靠性最高的是"},{"id":"9EB9392E-1365-427A-B6B0-A848ABE7D52A","source":"复习题1","type":"单选题","stem":"DCS的特点是（　）。","options":[{"key":"A","text":"分散控制、集中操作"},{"key":"B","text":"集中控制、分散操作"},{"key":"C","text":"完全分散、无中心"},{"key":"D","text":"单一回路、独立运行"}],"answer":"A","answerTexts":["分散控制、集中操作"],"explanation":"DCS具有分散控制、集中操作、分级管理、配置灵活、组态方便等特点。","stemKey":"dcs的特点是"},{"id":"F0707D76-13D2-4C3C-ABFC-D313E3294FBC","source":"复习题1","type":"单选题","stem":"利用到达时间（TOA）定位，至少需要（　）个基站才能确定移动台位置。","options":[{"key":"A","text":"1"},{"key":"B","text":"2"},{"key":"C","text":"3"},{"key":"D","text":"4"}],"answer":"C","answerTexts":["3"],"explanation":"TOA定位根据信号传播时间计算距离，至少需要3个基站才能确定移动台位置。","stemKey":"利用到达时间toa定位至少需要个基站才能确定移动台位置"},{"id":"9A17EF51-3DD8-4DDC-928E-A2834D3496AB","source":"复习题1","type":"单选题","stem":"移动互联网是移动通信设备与（　）的结合，是二者优势的融合。","options":[{"key":"A","text":"局域网"},{"key":"B","text":"互联网"},{"key":"C","text":"广电网"},{"key":"D","text":"卫星网"}],"answer":"B","answerTexts":["互联网"],"explanation":"移动互联网是移动通信设备与互联网的结合，兼具移动通信的便捷性和互联网的开放性。","stemKey":"移动互联网是移动通信设备与的结合是二者优势的融合"},{"id":"27925E38-6D0E-4482-B5B8-0029F4F980BB","source":"复习题1","type":"单选题","stem":"PLC、CNC系统和人机界面（HMI）属于自动化产品中的（　）。","options":[{"key":"A","text":"驱动层"},{"key":"B","text":"控制层"},{"key":"C","text":"执行层"},{"key":"D","text":"感知层"}],"answer":"B","answerTexts":["控制层"],"explanation":"自动化产品分为控制层、驱动层和执行层，PLC、CNC系统和HMI等属于控制层。","stemKey":"plccnc系统和人机界面hmi属于自动化产品中的"},{"id":"F8C2724C-1107-49C1-8BEE-985F63463F83","source":"复习题1","type":"单选题","stem":"边缘计算主要体现网络、计算、存储和（　）几个方面的优化处理。","options":[{"key":"A","text":"界面"},{"key":"B","text":"运维"},{"key":"C","text":"营销"},{"key":"D","text":"安全"}],"answer":"D","answerTexts":["安全"],"explanation":"边缘计算在网络、计算、存储和安全几个方面进行优化处理，是云计算的补充和延伸。","stemKey":"边缘计算主要体现网络计算存储和几个方面的优化处理"},{"id":"57581CD6-BB06-4E40-BCE2-FE053A02F907","source":"复习题1","type":"单选题","stem":"1999年提出物联网概念的是（　）Auto-ID中心。","options":[{"key":"A","text":"美国"},{"key":"B","text":"英国"},{"key":"C","text":"德国"},{"key":"D","text":"日本"}],"answer":"A","answerTexts":["美国"],"explanation":"1999年美国Auto-ID中心提出物联网概念，其核心思想是通过RFID等信息传感设备把物品与互联网连接起来。","stemKey":"1999年提出物联网概念的是autoid中心"},{"id":"D7B9575F-B33E-4391-BAF3-BB2C56365DB6","source":"复习题1","type":"单选题","stem":"RFID的中文含义是（　）。","options":[{"key":"A","text":"红外感应"},{"key":"B","text":"无线射频识别"},{"key":"C","text":"条码识别"},{"key":"D","text":"卫星定位"}],"answer":"B","answerTexts":["无线射频识别"],"explanation":"RFID即Radio Frequency Identification，中文为无线射频识别，是一种非接触式自动识别技术。","stemKey":"rfid的中文含义是"},{"id":"D73C5D2A-F695-45DC-8998-BB3608DF72C0","source":"复习题1","type":"单选题","stem":"5G的连接密度为每平方公里（　）台设备。","options":[{"key":"A","text":"10万"},{"key":"B","text":"100万"},{"key":"C","text":"1000万"},{"key":"D","text":"1亿"}],"answer":"B","answerTexts":["100万"],"explanation":"5G的连接密度为每平方公里100万台设备，是4G的10倍以上。","stemKey":"5g的连接密度为每平方公里台设备"},{"id":"887CDBF1-15B5-4421-9456-4C0B247622B6","source":"复习题1","type":"单选题","stem":"我国工业互联网标识解析国家顶级节点已在北京、上海、广州、重庆和（　）建立。","options":[{"key":"A","text":"成都"},{"key":"B","text":"武汉"},{"key":"C","text":"西安"},{"key":"D","text":"杭州"}],"answer":"B","answerTexts":["武汉"],"explanation":"2019年工业互联网标识解析国家顶级节点已在北京、上海、广州、重庆和武汉建立。","stemKey":"我国工业互联网标识解析国家顶级节点已在北京上海广州重庆和建立"},{"id":"1F14159E-6F8C-4814-A027-519E1ED8DF4D","source":"复习题1","type":"单选题","stem":"GPS系统由空间卫星系统、地面监测系统和（　）组成。","options":[{"key":"A","text":"用户接收系统"},{"key":"B","text":"地面发射系统"},{"key":"C","text":"数据交换系统"},{"key":"D","text":"导航控制中心"}],"answer":"A","answerTexts":["用户接收系统"],"explanation":"GPS由空间卫星系统、地面监测系统和用户接收系统三大部分组成。","stemKey":"gps系统由空间卫星系统地面监测系统和组成"},{"id":"45324CC5-16CF-4DFE-948E-5682E6A586B1","source":"复习题1","type":"单选题","stem":"全球PLC市场基本由美、欧、日、韩厂商占据（　）以上的市场份额。","options":[{"key":"A","text":"40%"},{"key":"B","text":"60%"},{"key":"C","text":"80%"},{"key":"D","text":"95%"}],"answer":"C","answerTexts":["80%"],"explanation":"全球PLC市场基本由美、欧、日、韩厂商占据80%以上的市场份额，高端市场几乎被国外巨头垄断。","stemKey":"全球plc市场基本由美欧日韩厂商占据以上的市场份额"},{"id":"A54FB88A-8EFA-4D43-8ECC-08B4D6BFDC94","source":"复习题1","type":"单选题","stem":"5G的网络时延可降低到（　）。","options":[{"key":"A","text":"1毫秒"},{"key":"B","text":"10毫秒"},{"key":"C","text":"50毫秒"},{"key":"D","text":"100毫秒"}],"answer":"A","answerTexts":["1毫秒"],"explanation":"5G网络时延可降低到1毫秒，是4G的五十分之一，可满足实时应用需求。","stemKey":"5g的网络时延可降低到"},{"id":"3CD94558-9B8B-4F7B-90A9-690753A0835D","source":"复习题1","type":"单选题","stem":"工业互联网主要由五大技术支撑，下列不属于这五大技术的是（　）。","options":[{"key":"A","text":"工业网络"},{"key":"B","text":"工业平台"},{"key":"C","text":"工业智能"},{"key":"D","text":"工业金融"}],"answer":"D","answerTexts":["工业金融"],"explanation":"工业互联网主要由工业软件、工业网络、工业平台、工业安全、工业智能五大技术支撑，不包括工业金融。","stemKey":"工业互联网主要由五大技术支撑下列不属于这五大技术的是"},{"id":"4973668A-00FC-48DF-AB04-C24BBFD842D8","source":"复习题1","type":"单选题","stem":"数字孪生概念最早由（　）于2002年提出。","options":[{"key":"A","text":"Michael Porter"},{"key":"B","text":"Michael Grieves"},{"key":"C","text":"Peter Drucker"},{"key":"D","text":"Kevin Ashton"}],"answer":"B","answerTexts":["Michael Grieves"],"explanation":"数字孪生概念最早由时任PLM顾问的Michael Grieves博士于2002年提出，后由NASA用于飞行器健康管理。","stemKey":"数字孪生概念最早由于2002年提出"},{"id":"158B3038-C50F-495B-B2A3-FC42F968128E","source":"复习题1","type":"单选题","stem":"工业机器人的关键零部件不包括（　）。","options":[{"key":"A","text":"减速器"},{"key":"B","text":"伺服电机"},{"key":"C","text":"控制器"},{"key":"D","text":"显示器"}],"answer":"D","answerTexts":["显示器"],"explanation":"工业机器人核心关键零部件包括减速器、伺服电机和控制器，显示器不属于关键零部件。","stemKey":"工业机器人的关键零部件不包括"},{"id":"6B7CC2C4-1A08-44DE-B649-6A209A6F8AE2","source":"复习题1","type":"单选题","stem":"变频器、伺服驱动器属于自动化产品中的（　）。","options":[{"key":"A","text":"驱动层"},{"key":"B","text":"控制层"},{"key":"C","text":"执行层"},{"key":"D","text":"网络层"}],"answer":"A","answerTexts":["驱动层"],"explanation":"驱动层产品包括变频器、伺服驱动器和软启动器等。","stemKey":"变频器伺服驱动器属于自动化产品中的"},{"id":"D3594100-9D54-4421-811C-D913535A937E","source":"复习题1","type":"单选题","stem":"下列不属于PLC主要特点的是（　）。","options":[{"key":"A","text":"可靠性高、抗干扰能力强"},{"key":"B","text":"通用性强、使用方便"},{"key":"C","text":"编程简单、易于掌握"},{"key":"D","text":"体积庞大、编程复杂"}],"answer":"D","answerTexts":["体积庞大、编程复杂"],"explanation":"PLC的特点是通用性强、使用方便、适应面广、可靠性高、抗干扰能力强、编程简单，体积庞大和编程复杂并非其特点。","stemKey":"下列不属于plc主要特点的是"},{"id":"D56FEB1D-E14B-4399-B513-39EAD4AE7EE9","source":"复习题1","type":"单选题","stem":"网络通信技术按通信对象划分，包括互联网技术、移动互联网技术和（　）。","options":[{"key":"A","text":"激光通信技术"},{"key":"B","text":"卫星通信技术"},{"key":"C","text":"物联网技术"},{"key":"D","text":"量子通信技术"}],"answer":"C","answerTexts":["物联网技术"],"explanation":"网络通信技术按通信对象划分，包括互联网技术、移动互联网技术和物联网技术。","stemKey":"网络通信技术按通信对象划分包括互联网技术移动互联网技术和"},{"id":"E6D7BF47-5232-48F7-915A-69E438962B9A","source":"复习题1","type":"单选题","stem":"P2P技术中，每台计算机扮演（　）的角色。","options":[{"key":"A","text":"仅客户机"},{"key":"B","text":"仅服务器"},{"key":"C","text":"仅路由器"},{"key":"D","text":"既是客户机又是服务器"}],"answer":"D","answerTexts":["既是客户机又是服务器"],"explanation":"P2P（对等网络）中每台计算机扮演的角色包括“客户机”与“服务器”两方面，既可获取资源也可提供服务。","stemKey":"p2p技术中每台计算机扮演的角色"},{"id":"1023B3CC-BB8D-424F-9BDF-EFE3C7EEEC8B","source":"复习题1","type":"单选题","stem":"RSS又称（　）。","options":[{"key":"A","text":"离散发布技术"},{"key":"B","text":"实时流媒体技术"},{"key":"C","text":"聚合内容技术"},{"key":"D","text":"对等传输技术"}],"answer":"C","answerTexts":["聚合内容技术"],"explanation":"RSS（Really Simple Syndication）又称聚合内容技术，是一种用于网上新闻频道、Blog和企业信息聚合的技术。","stemKey":"rss又称"},{"id":"636FCE79-EB17-40FF-B50E-0AEF190B6C10","source":"复习题1","type":"单选题","stem":"5G的峰值速率为（　），是4G的20倍。","options":[{"key":"A","text":"1Gbit/s"},{"key":"B","text":"10Gbit/s"},{"key":"C","text":"20Gbit/s"},{"key":"D","text":"100Gbit/s"}],"answer":"C","answerTexts":["20Gbit/s"],"explanation":"5G峰值速率为20Gbit/s，是4G的20倍；用户体验速率可达100Mbit/s。","stemKey":"5g的峰值速率为是4g的20倍"},{"id":"6E7BB67B-2EB8-40F9-A74B-75AA06E59B14","source":"复习题1","type":"单选题","stem":"工业软件主要分为研发设计类、生产管理类和（　）三类。","options":[{"key":"A","text":"办公协同类"},{"key":"B","text":"财务管理类"},{"key":"C","text":"运营管理类"},{"key":"D","text":"人力资源类"}],"answer":"C","answerTexts":["运营管理类"],"explanation":"工业软件主要分为研发设计类、生产管理类和运营管理类三大类。","stemKey":"工业软件主要分为研发设计类生产管理类和三类"},{"id":"980BAE55-89D6-4419-B036-48CE20E1D23A","source":"复习题1","type":"单选题","stem":"工业人工智能的赋能路径包括知识工程路径和（　）路径。","options":[{"key":"A","text":"数据仓库"},{"key":"B","text":"统计计算"},{"key":"C","text":"专家系统"},{"key":"D","text":"流程再造"}],"answer":"B","answerTexts":["统计计算"],"explanation":"工业人工智能有以知识工程为代表的路径和以神经网络与机器学习为代表的统计计算路径。","stemKey":"工业人工智能的赋能路径包括知识工程路径和路径"},{"id":"D833D233-02CB-425C-B6D2-E6AADF941C32","source":"复习题1","type":"单选题","stem":"2019年工信部评选的十大“双跨”平台不包括（　）。","options":[{"key":"A","text":"海尔COSMOPlat"},{"key":"B","text":"树根互联"},{"key":"C","text":"华为FusionPlant"},{"key":"D","text":"GE Predix"}],"answer":"D","answerTexts":["GE Predix"],"explanation":"十大“双跨”平台包括海尔COSMOPlat、东方国信、树根互联、航天云网INDICS、用友、阿里supET、浪潮云In-Cloud、华为FusionPlant、富士康BEACON、徐工汉云，Predix是GE的国外平台。","stemKey":"2019年工信部评选的十大双跨平台不包括"},{"id":"B96C0281-6D7E-4EAB-ACCA-E11F04829EC7","source":"复习题1","type":"单选题","stem":"现场总线控制系统（FCS）的核心是（　）。","options":[{"key":"A","text":"集中控制器"},{"key":"B","text":"模拟仪表"},{"key":"C","text":"现场总线技术"},{"key":"D","text":"工业以太网"}],"answer":"C","answerTexts":["现场总线技术"],"explanation":"FCS的核心是现场总线技术，现场总线是连接智能现场设备和自动化系统的数字式、双向传输、多分支结构的通信网络。","stemKey":"现场总线控制系统fcs的核心是"},{"id":"54387A50-CE51-458A-9903-D2CB9C175C88","source":"复习题1","type":"单选题","stem":"目前现场总线国际标准共有（　）个。","options":[{"key":"A","text":"6"},{"key":"B","text":"8"},{"key":"C","text":"10"},{"key":"D","text":"12"}],"answer":"B","answerTexts":["8"],"explanation":"IEC制定并经过多次修改后确定的现场总线国际标准为8个。","stemKey":"目前现场总线国际标准共有个"},{"id":"3F6151FB-6A56-4111-833E-B3A947562A0E","source":"复习题1","type":"单选题","stem":"下列属于非对称加密算法的是（　）。","options":[{"key":"A","text":"DES"},{"key":"B","text":"RSA"},{"key":"C","text":"AES"},{"key":"D","text":"MD5"}],"answer":"B","answerTexts":["RSA"],"explanation":"RSA是非对称加密算法的代表，DES和AES属于对称加密算法，MD5属于散列算法。","stemKey":"下列属于非对称加密算法的是"},{"id":"8ECE2F30-F8C3-41E1-910B-8174DBCAA269","source":"复习题1","type":"单选题","stem":"零信任安全的基础设施一般不包括（　）。","options":[{"key":"A","text":"设备与用户认证代理"},{"key":"B","text":"可信访问网关"},{"key":"C","text":"智能身份平台"},{"key":"D","text":"物理隔离网闸"}],"answer":"D","answerTexts":["物理隔离网闸"],"explanation":"零信任基础设施主要包括设备与用户认证代理、可信访问网关和智能身份平台，不包括物理隔离网闸。","stemKey":"零信任安全的基础设施一般不包括"},{"id":"B3320226-1F8D-465D-BB28-13BB7CF21271","source":"复习题1","type":"单选题","stem":"下列不属于工业大数据“4V”特点的是（　）。","options":[{"key":"A","text":"体量大"},{"key":"B","text":"生成快"},{"key":"C","text":"类型多"},{"key":"D","text":"可视化程度高"}],"answer":"D","answerTexts":["可视化程度高"],"explanation":"工业大数据的4V为体量大（Volume）、生成快（Velocity）、类型多（Variety）和价值密度低（Value）。","stemKey":"下列不属于工业大数据4v特点的是"},{"id":"D967C8F3-81B4-46D3-B855-3ED6CD494996","source":"复习题1","type":"单选题","stem":"下列不属于工业互联网信息安全技术的是（　）。","options":[{"key":"A","text":"密码技术"},{"key":"B","text":"认证技术"},{"key":"C","text":"防火墙技术"},{"key":"D","text":"网络切片技术"}],"answer":"D","answerTexts":["网络切片技术"],"explanation":"工业互联网信息安全技术包括密码技术、认证技术、访问控制技术、防火墙技术、网闸技术、零信任安全和漏洞挖掘技术等，网络切片属于5G网络技术。","stemKey":"下列不属于工业互联网信息安全技术的是"},{"id":"88D3C1CC-9638-41C9-A2D1-0869F8986A94","source":"复习题1","type":"单选题","stem":"工业大数据按用途主要分为经营性数据、生产性数据和（　）。","options":[{"key":"A","text":"社交类数据"},{"key":"B","text":"环境类数据"},{"key":"C","text":"广告类数据"},{"key":"D","text":"娱乐类数据"}],"answer":"B","answerTexts":["环境类数据"],"explanation":"工业大数据按用途主要分为经营性数据、生产性数据和环境类数据。","stemKey":"工业大数据按用途主要分为经营性数据生产性数据和"},{"id":"4AA22A36-8486-4E55-B3A6-6325D1FB6ADA","source":"复习题1","type":"单选题","stem":"高性能计算机的主要架构不包括（　）。","options":[{"key":"A","text":"对称多处理机（SMP）"},{"key":"B","text":"大规模并行处理机（MPP）"},{"key":"C","text":"GPGPU"},{"key":"D","text":"单机串行机"}],"answer":"D","answerTexts":["单机串行机"],"explanation":"高性能计算机架构包括星群架构、向量处理机（PVP）、对称多处理机（SMP）、大规模并行处理机（MPP）、工作站集群（COW）、网格、云、边缘、GPGPU等，不包括单机串行机。","stemKey":"高性能计算机的主要架构不包括"},{"id":"A157BDD6-073C-4D5D-B7DA-005860DA9562","source":"复习题1","type":"单选题","stem":"工业互联网环境下的（　）技术是数据采集的新技术手段，可提升数据采集的准确性与实时性。","options":[{"key":"A","text":"数据压缩"},{"key":"B","text":"数据脱敏"},{"key":"C","text":"数据归档"},{"key":"D","text":"数据智能感知采集"}],"answer":"D","answerTexts":["数据智能感知采集"],"explanation":"在工业互联网环境下，数据智能感知采集技术是数据采集的新技术手段。","stemKey":"工业互联网环境下的技术是数据采集的新技术手段可提升数据采集的准确性与实时性"},{"id":"50E5A333-7379-4DC9-9303-BF2E75D90640","source":"复习题1","type":"单选题","stem":"下列属于对称加密算法的是（　）。","options":[{"key":"A","text":"DES"},{"key":"B","text":"RSA"},{"key":"C","text":"ECC"},{"key":"D","text":"DSA"}],"answer":"A","answerTexts":["DES"],"explanation":"DES属于对称加密算法，加密与解密使用相同密钥；RSA属于非对称加密算法。","stemKey":"下列属于对称加密算法的是"},{"id":"4B7E5D4F-BCD7-421A-92C1-6CEACC8306ED","source":"复习题1","type":"单选题","stem":"工业控制系统漏洞挖掘技术包括静态挖掘技术和（　）。","options":[{"key":"A","text":"逆向编译技术"},{"key":"B","text":"动态挖掘技术"},{"key":"C","text":"日志分析技术"},{"key":"D","text":"流量镜像技术"}],"answer":"B","answerTexts":["动态挖掘技术"],"explanation":"工业控制系统漏洞挖掘技术包括静态挖掘技术和动态挖掘（模糊测试）技术。","stemKey":"工业控制系统漏洞挖掘技术包括静态挖掘技术和"},{"id":"15403075-A0BF-4F85-856B-DEE1DD903236","source":"复习题1","type":"单选题","stem":"防火墙的主要作用是（　）。","options":[{"key":"A","text":"提高网络带宽"},{"key":"B","text":"隔离不同网络安全域并控制信息流"},{"key":"C","text":"压缩传输数据"},{"key":"D","text":"实现负载均衡"}],"answer":"B","answerTexts":["隔离不同网络安全域并控制信息流"],"explanation":"防火墙用于隔离不同网络安全域，通过控制进出系统的信息流提供安全保护。","stemKey":"防火墙的主要作用是"},{"id":"0A28E4D6-194B-4C58-B01B-33388031FD2E","source":"复习题1","type":"单选题","stem":"5G的关键技术不包括（　）。","options":[{"key":"A","text":"网络功能虚拟化（NFV）"},{"key":"B","text":"软件定义网络（SDN）"},{"key":"C","text":"网络切片"},{"key":"D","text":"RFID"}],"answer":"D","answerTexts":["RFID"],"explanation":"5G的关键技术包括网络功能虚拟化（NFV）、软件定义网络（SDN）和网络切片，不包括RFID。","stemKey":"5g的关键技术不包括"},{"id":"CCA3F7A7-4E87-4EFE-A2F3-0F8B36AB9936","source":"复习题1","type":"单选题","stem":"2006年首次提出“云计算”概念的是（　）。","options":[{"key":"A","text":"亚马逊"},{"key":"B","text":"谷歌"},{"key":"C","text":"微软"},{"key":"D","text":"IBM"}],"answer":"B","answerTexts":["谷歌"],"explanation":"2006年谷歌首次正式提出“云计算”概念，云计算是分布式计算、并行计算和网格计算的发展。","stemKey":"2006年首次提出云计算概念的是"},{"id":"6AB05114-0BC1-4C44-AB5B-6A21BFC3C775","source":"复习题1","type":"单选题","stem":"下列不属于数字孪生典型特征的是（　）。","options":[{"key":"A","text":"数据管理"},{"key":"B","text":"精准映射"},{"key":"C","text":"软件定义"},{"key":"D","text":"人工干预"}],"answer":"D","answerTexts":["人工干预"],"explanation":"数字孪生的典型特征包括数据管理、模型支持、软件定义、精准映射和智能决策，不包括人工干预。","stemKey":"下列不属于数字孪生典型特征的是"},{"id":"A5630945-86AA-4D0C-AFFD-7B890868D407","source":"复习题1","type":"单选题","stem":"下列不属于NIST零信任架构技术方案的是（　）。","options":[{"key":"A","text":"软件定义边界（SDP）"},{"key":"B","text":"身份与访问管理（IAM）"},{"key":"C","text":"微隔离技术（Micro-Segmentation）"},{"key":"D","text":"令牌环"}],"answer":"D","answerTexts":["令牌环"],"explanation":"NIST零信任架构的技术方案包括软件定义边界（SDP）、身份与访问管理（IAM）和微隔离技术（Micro-Segmentation），不包括令牌环。","stemKey":"下列不属于nist零信任架构技术方案的是"},{"id":"1FAB2A6A-D9F5-49B1-BA28-65A00750C815","source":"复习题1","type":"单选题","stem":"DCS（分布式控制系统）是一种具有（　）的工业过程控制系统。","options":[{"key":"A","text":"分布式网络结构"},{"key":"B","text":"单回路结构"},{"key":"C","text":"星型总线结构"},{"key":"D","text":"集中式主机结构"}],"answer":"A","answerTexts":["分布式网络结构"],"explanation":"DCS是分布式控制系统的简称，是一种具有分布式网络结构的工业过程控制系统，具有分散控制、集中操作的特点。","stemKey":"dcs分布式控制系统是一种具有的工业过程控制系统"},{"id":"63569445-92FF-4ABD-9521-FC065F48F2E0","source":"复习题1","type":"单选题","stem":"云计算的服务模式包括（　）。","options":[{"key":"A","text":"SaaS、PaaS、IaaS"},{"key":"B","text":"BaaS、DaaS、FaaS"},{"key":"C","text":"SaaS、CaaS、MaaS"},{"key":"D","text":"IaaS、NaaS、PaaS"}],"answer":"A","answerTexts":["SaaS、PaaS、IaaS"],"explanation":"云计算的服务模式包括SaaS（软件即服务）、PaaS（平台即服务）和IaaS（基础设施即服务）。","stemKey":"云计算的服务模式包括"},{"id":"E7FC8250-4341-4485-833C-AE8C15079966","source":"复习题1","type":"单选题","stem":"网闸的结构有2+1结构和（　）两种。","options":[{"key":"A","text":"双机热备结构"},{"key":"B","text":"四层结构"},{"key":"C","text":"三系统结构"},{"key":"D","text":"环型结构"}],"answer":"C","answerTexts":["三系统结构"],"explanation":"网闸结构包括2+1结构和三系统结构（内网处理单元、外网处理单元和隔离交换单元）。","stemKey":"网闸的结构有2+1结构和两种"},{"id":"CA03977C-6516-4507-A93E-2D20BBBCD8F6","source":"复习题1","type":"单选题","stem":"工业大数据是工业互联网获得真正意义上企业应用价值的（　）。","options":[{"key":"A","text":"附属功能"},{"key":"B","text":"技术负担"},{"key":"C","text":"制胜关键"},{"key":"D","text":"过渡方案"}],"answer":"C","answerTexts":["制胜关键"],"explanation":"工业大数据是工业互联网获得真正意义上企业应用价值的制胜关键，也是工业互联网落地的根本。","stemKey":"工业大数据是工业互联网获得真正意义上企业应用价值的"},{"id":"018F2B06-0FEC-4546-99D4-E5AE74913563","source":"复习题1","type":"单选题","stem":"RSA算法的安全性基础是（　）。","options":[{"key":"A","text":"离散对数问题"},{"key":"B","text":"椭圆曲线问题"},{"key":"C","text":"大整数分解问题"},{"key":"D","text":"最短路径问题"}],"answer":"C","answerTexts":["大整数分解问题"],"explanation":"RSA算法基于大整数分解的数学难题，把一个大整数分解成两个质数因子在实践中非常困难。","stemKey":"rsa算法的安全性基础是"},{"id":"D22817E6-F82F-4979-8882-E9FD0E113CA4","source":"复习题1","type":"单选题","stem":"天地一体化信息网络包括技术体制和（　）两方面内容，是将地面网络与空间网络相结合的一体化信息网络。","options":[{"key":"A","text":"应用软件"},{"key":"B","text":"网络系统设施"},{"key":"C","text":"管理流程"},{"key":"D","text":"商业模式"}],"answer":"B","answerTexts":["网络系统设施"],"explanation":"天地一体化信息网络包括技术体制和网络系统设施两方面内容。","stemKey":"天地一体化信息网络包括技术体制和两方面内容是将地面网络与空间网络相结合的一体化信息网络"},{"id":"528E7A96-4959-4791-BFBC-F62CF76AC776","source":"复习题1","type":"单选题","stem":"（　）技术是数字孪生技术的基础。","options":[{"key":"A","text":"区块链"},{"key":"B","text":"建模仿真"},{"key":"C","text":"5G通信"},{"key":"D","text":"边缘计算"}],"answer":"B","answerTexts":["建模仿真"],"explanation":"建模仿真技术是数字孪生技术的基础，数字孪生是CPS在设备设计和工业制造中的一种具体形式。","stemKey":"技术是数字孪生技术的基础"},{"id":"DF190B09-FE35-400C-AB2E-87EF47E78656","source":"复习题1","type":"单选题","stem":"虚拟化云服务运行技术中，实现云服务高效化的主流技术是（　）。","options":[{"key":"A","text":"MapReduce"},{"key":"B","text":"SOAP"},{"key":"C","text":"REST"},{"key":"D","text":"ZigBee"}],"answer":"A","answerTexts":["MapReduce"],"explanation":"MapReduce是目前云计算中实现云服务高效化的主流技术之一，属于虚拟化云服务运行技术。","stemKey":"虚拟化云服务运行技术中实现云服务高效化的主流技术是"},{"id":"C4099351-AD44-43FD-855E-895D3A9045CF","source":"复习题1","type":"单选题","stem":"边缘计算是（　）的补充和延伸。","options":[{"key":"A","text":"云计算"},{"key":"B","text":"大数据"},{"key":"C","text":"物联网"},{"key":"D","text":"区块链"}],"answer":"A","answerTexts":["云计算"],"explanation":"边缘计算是云计算的补充和延伸，将部分数据处理能力下沉到网络边缘。","stemKey":"边缘计算是的补充和延伸"},{"id":"A97FB8DB-5EF4-4C0B-B3A2-6F03DDF18692","source":"复习题1","type":"单选题","stem":"工业大数据的三个主要来源不包括（　）。","options":[{"key":"A","text":"企业经营管理数据"},{"key":"B","text":"制造全生命周期数据"},{"key":"C","text":"技术产品设备数据"},{"key":"D","text":"社交媒体数据"}],"answer":"D","answerTexts":["社交媒体数据"],"explanation":"工业大数据主要来自企业经营管理数据、制造全生命周期数据和技术产品设备数据，社交媒体数据不属于其三个主要来源。","stemKey":"工业大数据的三个主要来源不包括"},{"id":"C82A8876-F0B5-436E-AA6E-5415B76224DF","source":"复习题1","type":"单选题","stem":"CAD是指（　）。","options":[{"key":"A","text":"计算机辅助设计"},{"key":"B","text":"计算机辅助制造"},{"key":"C","text":"计算机辅助工程"},{"key":"D","text":"计算机辅助测试"}],"answer":"A","answerTexts":["计算机辅助设计"],"explanation":"CAD即Computer Aided Design，计算机辅助设计，是研发设计类工业软件的代表。","stemKey":"cad是指"},{"id":"AD95D03C-19EB-40C1-A730-01ED204CB040","source":"复习题1","type":"单选题","stem":"现代建模仿真技术体系包括建模技术、建模仿真支撑技术和（　）。","options":[{"key":"A","text":"数据治理技术"},{"key":"B","text":"网络切片技术"},{"key":"C","text":"仿真应用技术"},{"key":"D","text":"身份认证技术"}],"answer":"C","answerTexts":["仿真应用技术"],"explanation":"现代建模仿真技术体系包括建模技术、建模仿真支撑技术和仿真应用技术。","stemKey":"现代建模仿真技术体系包括建模技术建模仿真支撑技术和"},{"id":"9286E648-E542-400F-851B-540C9D3456B6","source":"复习题1","type":"单选题","stem":"SaaS的含义是（　）。","options":[{"key":"A","text":"基础设施即服务"},{"key":"B","text":"平台即服务"},{"key":"C","text":"软件即服务"},{"key":"D","text":"数据即服务"}],"answer":"C","answerTexts":["软件即服务"],"explanation":"SaaS即Software as a Service，软件即服务；PaaS为平台即服务，IaaS为基础设施即服务。","stemKey":"saas的含义是"},{"id":"5C1FD905-27F5-49E9-84F1-A6D58A7AD6CE","source":"复习题1","type":"单选题","stem":"访问SupOS需在操作系统环境下使用Chrome（　）及以上版本浏览器。","options":[{"key":"A","text":"V84"},{"key":"B","text":"V74"},{"key":"C","text":"V64"},{"key":"D","text":"V54"}],"answer":"A","answerTexts":["V84"],"explanation":"用户需使用Chrome V84及以上版本浏览器访问SupOS，实际配置要求取决于企业规模、支持位号和客户端数量。","stemKey":"访问supos需在操作系统环境下使用chrome及以上版本浏览器"},{"id":"C7541885-5FE8-4D6A-9AEC-E147645AF93F","source":"复习题1","type":"单选题","stem":"航天云网建设的工业互联网平台是（　）。","options":[{"key":"A","text":"根云"},{"key":"B","text":"INDICS"},{"key":"C","text":"COSMOPlat"},{"key":"D","text":"M.IoT"}],"answer":"B","answerTexts":["INDICS"],"explanation":"中国航天科工集团2015年6月启动工业互联网平台INDICS建设，2017年6月15日正式向全球发布。","stemKey":"航天云网建设的工业互联网平台是"},{"id":"DB12B41F-918B-48F5-9E4D-2E769E4BC729","source":"复习题1","type":"单选题","stem":"ThingWorx的“无代码”开发可将开发速度提高（　）。","options":[{"key":"A","text":"2~3倍"},{"key":"B","text":"5~10倍"},{"key":"C","text":"10~20倍"},{"key":"D","text":"20倍以上"}],"answer":"B","answerTexts":["5~10倍"],"explanation":"ThingWorx的“无代码”开发支持创建物模型，可实现高效率和高重用率，将开发速度提高5~10倍。","stemKey":"thingworx的无代码开发可将开发速度提高"},{"id":"05B2787F-6C79-4174-944F-98214BD2F888","source":"复习题1","type":"单选题","stem":"2013年率先推出Predix公有云平台的是（　）。","options":[{"key":"A","text":"西门子"},{"key":"B","text":"通用电气"},{"key":"C","text":"PTC"},{"key":"D","text":"ABB"}],"answer":"B","answerTexts":["通用电气"],"explanation":"2013年通用电气（GE）率先推出Predix公有云平台，随后其他公司纷纷加入。","stemKey":"2013年率先推出predix公有云平台的是"},{"id":"277A6238-ABD3-4F58-824F-5E41E7407C45","source":"复习题1","type":"单选题","stem":"下列属于德国代表性工业互联网平台的是（　）。","options":[{"key":"A","text":"MindSphere"},{"key":"B","text":"Predix"},{"key":"C","text":"ThingWorx"},{"key":"D","text":"Ability"}],"answer":"A","answerTexts":["MindSphere"],"explanation":"德国代表性平台有西门子的MindSphere和SAP的Leonardo，Predix为美国GE平台，Ability为瑞士ABB平台。","stemKey":"下列属于德国代表性工业互联网平台的是"},{"id":"AA86987B-901E-419F-A10D-777925ACC2FD","source":"复习题1","type":"单选题","stem":"SAP Leonardo的架构分为边缘层、平台层、应用层和（　）。","options":[{"key":"A","text":"网络层"},{"key":"B","text":"控制层"},{"key":"C","text":"数据层"},{"key":"D","text":"桥接层"}],"answer":"D","answerTexts":["桥接层"],"explanation":"SAP Leonardo架构分为边缘层、平台层、应用层和桥接层。","stemKey":"sapleonardo的架构分为边缘层平台层应用层和"},{"id":"11F8F4FB-5F0A-460E-9703-3EBB867C7005","source":"复习题1","type":"单选题","stem":"SupOS数据接入中最小的数据载体是（　）。","options":[{"key":"A","text":"标签"},{"key":"B","text":"源点"},{"key":"C","text":"驱动"},{"key":"D","text":"对象实例"}],"answer":"A","answerTexts":["标签"],"explanation":"标签是SupOS数据接入中最小的数据载体，一个标签与设备的一个测点对应。","stemKey":"supos数据接入中最小的数据载体是"},{"id":"DA7C08FD-9758-4713-913B-E4A795EF210D","source":"复习题1","type":"单选题","stem":"树根互联打造的工业互联网平台是（　）。","options":[{"key":"A","text":"根云"},{"key":"B","text":"INDICS"},{"key":"C","text":"supET"},{"key":"D","text":"FusionPlant"}],"answer":"A","answerTexts":["根云"],"explanation":"树根互联是三一集团2016年投资孵化的公司，打造了根云工业互联网平台。","stemKey":"树根互联打造的工业互联网平台是"},{"id":"9CB4761F-A124-47B2-A5B7-13A63739C812","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统的通用适配能力中，兼容适配的协议种类达（　）种。","options":[{"key":"A","text":"152"},{"key":"B","text":"252"},{"key":"C","text":"352"},{"key":"D","text":"452"}],"answer":"C","answerTexts":["352"],"explanation":"SupOS产品特点之一是泛在接入、通用适配，兼容适配的协议种类达352种。","stemKey":"supos工业操作系统的通用适配能力中兼容适配的协议种类达种"},{"id":"011E9579-1DFF-4625-A5CB-CAAC4A318971","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统基于工业（　）技术融合，将工业技术原理、行业知识、基础工艺和模型工具规则化、软件化、模块化。","options":[{"key":"A","text":"3T"},{"key":"B","text":"4T"},{"key":"C","text":"5T"},{"key":"D","text":"7T"}],"answer":"C","answerTexts":["5T"],"explanation":"SupOS基于5T技术融合，即PT工艺技术、ET设备技术、OT运营技术、AT自动化技术和IT信息技术。","stemKey":"supos工业操作系统基于工业技术融合将工业技术原理行业知识基础工艺和模型工具规则化软件化模块化"},{"id":"CE01696F-0038-4564-96CC-0CE0BCB1C2E8","source":"复习题1","type":"单选题","stem":"在采集器连接指定类型设备时，需在（　）中添加对应类型驱动的实例并配置连接参数。","options":[{"key":"A","text":"驱动管理"},{"key":"B","text":"对象模型管理"},{"key":"C","text":"标签管理"},{"key":"D","text":"源点管理"}],"answer":"D","answerTexts":["源点管理"],"explanation":"源点管理中需添加对应类型驱动的实例，在实例中配置与设备的连接参数，实现采集器与设备的互联。","stemKey":"在采集器连接指定类型设备时需在中添加对应类型驱动的实例并配置连接参数"},{"id":"B61E20DD-6CEC-4C28-9C82-42E0E997E903","source":"复习题1","type":"单选题","stem":"SAP HANA平台架构主要包括接入层、数据层和（　）。","options":[{"key":"A","text":"边缘层"},{"key":"B","text":"网络层"},{"key":"C","text":"应用层"},{"key":"D","text":"桥接层"}],"answer":"C","answerTexts":["应用层"],"explanation":"SAP HANA平台架构主要包括接入层、数据层和应用层。","stemKey":"saphana平台架构主要包括接入层数据层和"},{"id":"F3D099CC-27D6-4F85-8AD1-5C9F67A2195C","source":"复习题1","type":"单选题","stem":"Predix Machine的主要职责是（　）。","options":[{"key":"A","text":"提供大数据存储"},{"key":"B","text":"构建工业App商店"},{"key":"C","text":"提供与工业资产之间安全的双向云连接并管理工业资产"},{"key":"D","text":"实现云端计费"}],"answer":"C","answerTexts":["提供与工业资产之间安全的双向云连接并管理工业资产"],"explanation":"Predix Machine是能够嵌入工业控制系统设备或网络网关的软件栈，负责提供与工业资产之间安全的双向云连接并管理工业资产。","stemKey":"predixmachine的主要职责是"},{"id":"CD25EB24-CEF2-4B40-BEC7-E69E69BF0625","source":"复习题1","type":"单选题","stem":"西门子MindSphere本质上是一个基于云的（　）。","options":[{"key":"A","text":"开放式物联网操作系统"},{"key":"B","text":"关系型数据库"},{"key":"C","text":"现场总线协议"},{"key":"D","text":"ERP系统"}],"answer":"A","answerTexts":["开放式物联网操作系统"],"explanation":"MindSphere本质上是一个基于云的开放式物联网操作系统，向下采集数据、向上提供分析与App开发服务。","stemKey":"西门子mindsphere本质上是一个基于云的"},{"id":"5EB6FE17-74C6-4258-9121-D1143E6D1BE2","source":"复习题1","type":"单选题","stem":"ThingWorx的事件驱动执行和3D存储引擎，其存储速度是传统关系型数据库的（　）。","options":[{"key":"A","text":"2倍"},{"key":"B","text":"5倍"},{"key":"C","text":"10倍"},{"key":"D","text":"100倍"}],"answer":"C","answerTexts":["10倍"],"explanation":"ThingWorx优化统一的时序、结构化和社交数据存储比传统关系数据库快10倍。","stemKey":"thingworx的事件驱动执行和3d存储引擎其存储速度是传统关系型数据库的"},{"id":"F73A871D-3585-4ECD-9814-312AD9CE7421","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统是以（　）为中心构建的一体化应用平台。","options":[{"key":"A","text":"企业"},{"key":"B","text":"设备"},{"key":"C","text":"政府"},{"key":"D","text":"开发者"}],"answer":"A","answerTexts":["企业"],"explanation":"SupOS是以企业为中心构建的面向过程监控、生产管理和经营决策的一体化应用平台。","stemKey":"supos工业操作系统是以为中心构建的一体化应用平台"},{"id":"18307756-C800-4162-82D2-5DE97737396B","source":"复习题1","type":"单选题","stem":"SAP HANA是（　）。","options":[{"key":"A","text":"一种工业现场总线"},{"key":"B","text":"基于内存计算的高性能实时数据计算平台"},{"key":"C","text":"一种PLC编程语言"},{"key":"D","text":"一个工业App市场"}],"answer":"B","answerTexts":["基于内存计算的高性能实时数据计算平台"],"explanation":"2011年SAP推出基于内存计算的高性能实时数据计算平台HANA，可部署在私有云和公共云上。","stemKey":"saphana是"},{"id":"F8467542-D9B9-41D9-B195-A1167AF6B41A","source":"复习题1","type":"单选题","stem":"单个supCollector采集器可接入（　）个测点并上送到SupOS。","options":[{"key":"A","text":"5000"},{"key":"B","text":"1万"},{"key":"C","text":"5万"},{"key":"D","text":"10万"}],"answer":"C","answerTexts":["5万"],"explanation":"supCollector是与SupOS配套的采集器，支持多种协议设备接入，单个采集器可接入5万个测点。","stemKey":"单个supcollector采集器可接入个测点并上送到supos"},{"id":"3D341E25-08AE-4A63-A78A-E0D80C52E440","source":"复习题1","type":"单选题","stem":"ABB Ability平台由（　）两部分组成。","options":[{"key":"A","text":"Edge和Device"},{"key":"B","text":"Ability Edge和Ability Cloud"},{"key":"C","text":"Cloud和App"},{"key":"D","text":"Gateway和Cloud"}],"answer":"B","answerTexts":["Ability Edge和Ability Cloud"],"explanation":"ABB Ability平台由Ability Edge和Ability Cloud两部分组成，Edge负责数据采集，Cloud基于微软Azure云基础设施。","stemKey":"abbability平台由两部分组成"},{"id":"E149DCEF-8202-42F9-A903-6A8183526078","source":"复习题1","type":"单选题","stem":"信息伪装技术包括叠加技术、数字水印技术和（　）。","options":[{"key":"A","text":"加密技术"},{"key":"B","text":"替声技术"},{"key":"C","text":"认证技术"},{"key":"D","text":"审计技术"}],"answer":"B","answerTexts":["替声技术"],"explanation":"信息伪装技术包括叠加技术、数字水印技术和替声技术，可使隐藏数据在传输中不被破坏。","stemKey":"信息伪装技术包括叠加技术数字水印技术和"},{"id":"6EA59B04-DFF0-48AC-9156-C3D75B1263E1","source":"复习题1","type":"单选题","stem":"SupOS多租户架构设计的关键技术是同一套程序下多个租户数据的（　）。","options":[{"key":"A","text":"共享"},{"key":"B","text":"合并"},{"key":"C","text":"隔离"},{"key":"D","text":"备份"}],"answer":"C","answerTexts":["隔离"],"explanation":"SupOS多租户架构重点解决同一套程序下多租户数据的隔离，防止租户数据被获取或篡改。","stemKey":"supos多租户架构设计的关键技术是同一套程序下多个租户数据的"},{"id":"672B5CF5-1ADD-4BD0-8165-92A08148E620","source":"复习题1","type":"单选题","stem":"SupOS提供的流程设计器基于（　）模型实现工作流设计。","options":[{"key":"A","text":"UML"},{"key":"B","text":"BPMN"},{"key":"C","text":"OSI"},{"key":"D","text":"ISA-95"}],"answer":"B","answerTexts":["BPMN"],"explanation":"SupOS提供基于BPMN模型的工作流设计器，通过流程元素和节点属性配置实现自动执行过程流转。","stemKey":"supos提供的流程设计器基于模型实现工作流设计"},{"id":"255CEC9A-72F3-4CE0-B4C8-F14ACDEFD576","source":"复习题1","type":"单选题","stem":"日本发那科公司推出的工业互联网平台是（　）。","options":[{"key":"A","text":"MindSphere"},{"key":"B","text":"INDICS"},{"key":"C","text":"FIELD system"},{"key":"D","text":"COSMOPlat"}],"answer":"C","answerTexts":["FIELD system"],"explanation":"发那科与思科、罗克韦尔等共同开发了FIELD system（FANUC Intelligent Edge Link and Drive system）。","stemKey":"日本发那科公司推出的工业互联网平台是"},{"id":"D0DC8B20-B1EB-430A-AAFE-2305A27A06F4","source":"复习题1","type":"单选题","stem":"虚拟样机建模仿真技术是基于（　）等技术和工具的系统级建模与仿真应用形式。","options":[{"key":"A","text":"CAx和DFx"},{"key":"B","text":"CNC和PLC"},{"key":"C","text":"RFID和传感器"},{"key":"D","text":"ERP和MES"}],"answer":"A","answerTexts":["CAx和DFx"],"explanation":"虚拟样机建模仿真技术是基于CAx（如CAD、CAM、CAE）和DFx（如DFA、DFM）等技术和工具的系统级建模与仿真应用形式。","stemKey":"虚拟样机建模仿真技术是基于等技术和工具的系统级建模与仿真应用形式"},{"id":"59CC167F-5C13-463E-A65C-5C1493A01C73","source":"复习题1","type":"单选题","stem":"SupOS的对象模型不包括（　）。","options":[{"key":"A","text":"对象模板"},{"key":"B","text":"对象实例"},{"key":"C","text":"功能集合"},{"key":"D","text":"数据字典"}],"answer":"D","answerTexts":["数据字典"],"explanation":"SupOS对象模型包括对象模板、对象实例、功能集合等元模型，还包括标签管理和数据集合，不包括数据字典。","stemKey":"supos的对象模型不包括"},{"id":"3D905B32-7E1B-47D6-91D3-8DE4CED29CBC","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统从功能应用上分为三层，不包括（　）。","options":[{"key":"A","text":"物联套件"},{"key":"B","text":"工业操作系统平台"},{"key":"C","text":"智能工业APP生态"},{"key":"D","text":"网络传输层"}],"answer":"D","answerTexts":["网络传输层"],"explanation":"SupOS从功能应用上分为物联套件、工业操作系统平台和智能工业APP生态三层，不包括网络传输层。","stemKey":"supos工业操作系统从功能应用上分为三层不包括"},{"id":"82C7EC3E-E95D-41AD-9ED2-D241602E71EE","source":"复习题1","type":"单选题","stem":"Predix平台整体架构分为三层，不包括（　）。","options":[{"key":"A","text":"边缘连接层"},{"key":"B","text":"平台层"},{"key":"C","text":"应用服务层"},{"key":"D","text":"数据治理层"}],"answer":"D","answerTexts":["数据治理层"],"explanation":"Predix整体架构分为边缘连接层、平台层和应用服务层，不包括数据治理层。","stemKey":"predix平台整体架构分为三层不包括"},{"id":"979B50F7-0C3E-4FD2-A2FA-5643EABA388E","source":"复习题1","type":"单选题","stem":"智慧农业模式可以从农业生产、（　）和农业经营三个方面为农业工作者带来收益。","options":[{"key":"A","text":"农业管理"},{"key":"B","text":"农业分析"},{"key":"C","text":"农业运输"},{"key":"D","text":"农业市场"}],"answer":"A","answerTexts":["农业管理"],"explanation":"智慧农业在农业生产、农业管理和农业经营三方面带来实实在在的收益。","stemKey":"智慧农业模式可以从农业生产和农业经营三个方面为农业工作者带来收益"},{"id":"3DD71420-471D-4B27-86F1-A7B7AAF76655","source":"复习题1","type":"单选题","stem":"智能锅炉云平台应用后，能耗降低约（　）。","options":[{"key":"A","text":"5%"},{"key":"B","text":"15%"},{"key":"C","text":"30%"},{"key":"D","text":"50%"}],"answer":"B","answerTexts":["15%"],"explanation":"平台应用后能耗降低15%，累计实现经济效益35亿元，每年减少碳排放26万吨。","stemKey":"智能锅炉云平台应用后能耗降低约"},{"id":"BAB5A81C-A53A-4A29-AC20-7AFD15AE61A1","source":"复习题1","type":"单选题","stem":"镇海炼化仪控设备管理平台实现的功能共有（　）项。","options":[{"key":"A","text":"六"},{"key":"B","text":"七"},{"key":"C","text":"九"},{"key":"D","text":"十二"}],"answer":"C","answerTexts":["九"],"explanation":"平台实现仪控设备健康管理、高级报警、智能巡检、KPI及四率管理、运行管理、备件管理、故障管理、知识库和大数据分析九大功能。","stemKey":"镇海炼化仪控设备管理平台实现的功能共有项"},{"id":"539657E1-17D1-4C9F-975B-58DB77A02DAA","source":"复习题1","type":"单选题","stem":"华为云智慧物流方案实施后，拣选效率提高约（　）。","options":[{"key":"A","text":"20%"},{"key":"B","text":"50%"},{"key":"C","text":"80%"},{"key":"D","text":"100%"}],"answer":"A","answerTexts":["20%"],"explanation":"该方案使拣选效率提高20%、存储空间优化30%、运输成本降低30%。","stemKey":"华为云智慧物流方案实施后拣选效率提高约"},{"id":"7EA3E94A-4BDD-42C3-A630-3B8F2C156562","source":"复习题1","type":"单选题","stem":"智慧水务运营云平台依托（　）建设。","options":[{"key":"A","text":"supOS平台"},{"key":"B","text":"华为云"},{"key":"C","text":"根云平台"},{"key":"D","text":"INDICS平台"}],"answer":"C","answerTexts":["根云平台"],"explanation":"2018年川仪环保科技与树根互联合作，基于根云平台打造覆盖污水处理全产业链的智慧水务运营云平台。","stemKey":"智慧水务运营云平台依托建设"},{"id":"8A722E1D-9045-4725-A142-41BEAA98C93D","source":"复习题1","type":"单选题","stem":"智能锅炉云平台主要建立在平台的（　）层的资源和工具上。","options":[{"key":"A","text":"仅IaaS"},{"key":"B","text":"仅PaaS"},{"key":"C","text":"IaaS、PaaS和SaaS"},{"key":"D","text":"仅SaaS"}],"answer":"C","answerTexts":["IaaS、PaaS和SaaS"],"explanation":"智能锅炉云平台建立在平台的IaaS、PaaS和SaaS层的资源和工具上。","stemKey":"智能锅炉云平台主要建立在平台的层的资源和工具上"},{"id":"2647E7A3-61E5-4DE1-965C-89DD994EADDB","source":"复习题1","type":"单选题","stem":"东方国信智能锅炉云平台服务的行业是（　）。","options":[{"key":"A","text":"热力行业"},{"key":"B","text":"物流行业"},{"key":"C","text":"农业"},{"key":"D","text":"港口行业"}],"answer":"A","answerTexts":["热力行业"],"explanation":"智能锅炉云平台是东方国信为工业锅炉领域（热力行业）打造的工业互联网平台。","stemKey":"东方国信智能锅炉云平台服务的行业是"},{"id":"873C0376-5723-40FF-832C-111D9803F615","source":"复习题1","type":"单选题","stem":"上海洋山港三期RTG远程改造采用（　）网络，并要求作业数据不离开港口MEC网络。","options":[{"key":"A","text":"Wi-Fi 4"},{"key":"B","text":"ZigBee"},{"key":"C","text":"5G"},{"key":"D","text":"蓝牙"}],"answer":"C","answerTexts":["5G"],"explanation":"改造使用移动5G网络，需满足低延迟和高带宽要求，同时确保港口作业数据不离开港口MEC网络。","stemKey":"上海洋山港三期rtg远程改造采用网络并要求作业数据不离开港口mec网络"},{"id":"C3EF1603-2C76-4528-849F-960F36C19D4F","source":"复习题1","type":"单选题","stem":"5G智慧港口安全方案基于（　）安全治理模式，形成全方位安全保护模式。","options":[{"key":"A","text":"云—网—边—端"},{"key":"B","text":"端—边—云"},{"key":"C","text":"网—云—端"},{"key":"D","text":"云—管—端"}],"answer":"A","answerTexts":["云—网—边—端"],"explanation":"方案基于“云—网—边—端”安全治理模式，形成云网边端协同多级联动的全方位安全保护模式。","stemKey":"5g智慧港口安全方案基于安全治理模式形成全方位安全保护模式"},{"id":"E131AD82-9EBB-4159-989C-CFB2218EBD64","source":"复习题1","type":"单选题","stem":"智慧水务运营云平台使环保设备的维护人工成本降低约（　）。","options":[{"key":"A","text":"50%"},{"key":"B","text":"80%"},{"key":"C","text":"30%"},{"key":"D","text":"20%"}],"answer":"B","answerTexts":["80%"],"explanation":"该平台使维护人工成本降低80%、运营成本降低30%以上、每吨水能耗降低23%。","stemKey":"智慧水务运营云平台使环保设备的维护人工成本降低约"},{"id":"C475BA83-D756-443F-9B49-E227A80078B1","source":"复习题1","type":"单选题","stem":"5G智慧港口改造的主要场景之一是（　）。","options":[{"key":"A","text":"基于无线视频回传的远程实时操控"},{"key":"B","text":"AI技术研发"},{"key":"C","text":"数字孪生建模"},{"key":"D","text":"身份认证系统建设"}],"answer":"A","answerTexts":["基于无线视频回传的远程实时操控"],"explanation":"基于无线视频回传的远程实时操控是5G智慧港口改造的主要场景之一，5G的大带宽、低时延保障了远程控制的稳定性。","stemKey":"5g智慧港口改造的主要场景之一是"},{"id":"883F9AD9-DE16-43D6-8533-4F4D92358171","source":"复习题1","type":"单选题","stem":"顺丰DHL采用基于（　）的工业互联网架构构建智能物流解决方案。","options":[{"key":"A","text":"联通云"},{"key":"B","text":"百度云"},{"key":"C","text":"阿里云"},{"key":"D","text":"华为云"}],"answer":"D","answerTexts":["华为云"],"explanation":"顺丰DHL采用华为云工业互联网架构，在华为云中部署边缘计算、前端传感设备和数字平台。","stemKey":"顺丰dhl采用基于的工业互联网架构构建智能物流解决方案"},{"id":"A29B2D00-0697-456A-A8AD-7216F19A5CF2","source":"复习题1","type":"单选题","stem":"农业大数据中心包含农业信息化综合服务模块、农业电子商务模块和（　）三个模块。","options":[{"key":"A","text":"农业金融模块"},{"key":"B","text":"农业旅游模块"},{"key":"C","text":"农业运输模块"},{"key":"D","text":"农业气象模块"}],"answer":"B","answerTexts":["农业旅游模块"],"explanation":"农业云数据中心包含农业信息化综合服务模块、农业电子商务模块和农业旅游模块。","stemKey":"农业大数据中心包含农业信息化综合服务模块农业电子商务模块和三个模块"},{"id":"2D87454E-F6F9-4E61-9074-8C9A7784B21F","source":"复习题1","type":"单选题","stem":"镇海炼化仪控管理平台基于（　）平台建设。","options":[{"key":"A","text":"MindSphere"},{"key":"B","text":"根云"},{"key":"C","text":"INDICS"},{"key":"D","text":"supOS"}],"answer":"D","answerTexts":["supOS"],"explanation":"镇海炼化基于工业互联网平台supOS，采集控制系统及仪表阀门状态、故障和视频等数据，建立仪控设备数据集成平台。","stemKey":"镇海炼化仪控管理平台基于平台建设"},{"id":"22963849-9C9E-4332-ABD5-2135ACD59165","source":"复习题1","type":"单选题","stem":"物流行业中实现分拣信息识别、身份实名认证和快速填单等功能，依靠的是（　）。","options":[{"key":"A","text":"指纹识别"},{"key":"B","text":"情绪识别"},{"key":"C","text":"文字识别"},{"key":"D","text":"图像识别"}],"answer":"C","answerTexts":["文字识别"],"explanation":"华为云物流配送管理系统以开放API形式提供文字识别（OCR）能力，实现分拣信息识别、身份证实名认证和快速填单。","stemKey":"物流行业中实现分拣信息识别身份实名认证和快速填单等功能依靠的是"},{"id":"3308F1D5-2F4D-40B4-91AC-86C33E434EA1","source":"复习题1","type":"单选题","stem":"工业3.0的起点是1969年第一个可编程逻辑控制器什么的使用","options":[{"key":"A","text":"Modicon084"},{"key":"B","text":"IBM5150"},{"key":"C","text":"ARPANET"},{"key":"D","text":"Predix"}],"answer":"A","answerTexts":["Modicon084"],"explanation":"","stemKey":"工业30的起点是1969年第一个可编程逻辑控制器什么的使用"},{"id":"58AD53DD-4AA6-4E31-9228-FC540201ECC4","source":"复习题1","type":"单选题","stem":"工业4.0是以什么为主导的第四次工业革命","options":[{"key":"A","text":"电力化"},{"key":"B","text":"自动化"},{"key":"C","text":"机械化"},{"key":"D","text":"智能化"}],"answer":"D","answerTexts":["智能化"],"explanation":"","stemKey":"工业40是以什么为主导的第四次工业革命"},{"id":"038EB01F-8028-4D72-9B15-4901070B134A","source":"复习题1","type":"单选题","stem":"“工业互联网”这一概念最早是由谁提出的","options":[{"key":"A","text":"通用电气"},{"key":"B","text":"西门子"},{"key":"C","text":"博世"},{"key":"D","text":"蒂森克虏伯"}],"answer":"A","answerTexts":["通用电气"],"explanation":"","stemKey":"工业互联网这一概念最早是由谁提出的"},{"id":"8C77F28D-A0E4-49F4-9E73-9995E0F880EB","source":"复习题1","type":"单选题","stem":"以下哪项不是工业互联网的特征","options":[{"key":"A","text":"互联"},{"key":"B","text":"集成"},{"key":"C","text":"数据"},{"key":"D","text":"实时"}],"answer":"D","answerTexts":["实时"],"explanation":"","stemKey":"以下哪项不是工业互联网的特征"},{"id":"D5B99053-8B29-4392-93F0-E60C33E7BF7D","source":"复习题1","type":"单选题","stem":"什么是CPS？","options":[{"key":"A","text":"中央处理系统"},{"key":"B","text":"信息物理系统"},{"key":"C","text":"控制电源"},{"key":"D","text":"路径受控系统"}],"answer":"B","answerTexts":["信息物理系统"],"explanation":"","stemKey":"什么是cps"},{"id":"AC85FA35-5659-475A-AF30-48A47298A5F6","source":"复习题1","type":"单选题","stem":"7.“互联网+”将是推动中国制造业新一轮快速发展的最大催化剂和引擎，而突破口就是智能制造。什么规划明确了中国制造未来发力的十大关键领域，包括新一代通信技术、高档数控机床和机器人等。","options":[{"key":"A","text":"《中国制造2025》"},{"key":"B","text":"《工业互联网白皮书（2021年）》"},{"key":"C","text":"《工业互联网综合标准化体系建设指南》"},{"key":"D","text":"《工业互联网平台标准体系框架》"}],"answer":"A","answerTexts":["《中国制造2025》"],"explanation":"","stemKey":"7互联网+将是推动中国制造业新一轮快速发展的最大催化剂和引擎而突破口就是智能制造什么规划明确了中国制造未来发力的十大关键领域包括新一代通信技术高档数控机床和机器人等"},{"id":"8F2E468E-CB80-405A-A5A9-6B356DC22C57","source":"复习题1","type":"单选题","stem":"不同于中国两化融合中强调的集成，德国工业互联网增加了","options":[{"key":"A","text":"横向集成"},{"key":"B","text":"端到端集成"},{"key":"C","text":"综合集成"},{"key":"D","text":"纵向集成"}],"answer":"B","answerTexts":["端到端集成"],"explanation":"","stemKey":"不同于中国两化融合中强调的集成德国工业互联网增加了"},{"id":"24EA4B46-3883-4C98-801C-B3DD4C40B464","source":"复习题1","type":"单选题","stem":"AII是国际上颇具代表性的产业联盟之一，其全称是什么？","options":[{"key":"A","text":"美国工业互联网联盟"},{"key":"B","text":"中国工业互联网产业联盟"},{"key":"C","text":"德国“工业4.0平台”"},{"key":"D","text":"英国工业互联网联盟"}],"answer":"B","answerTexts":["中国工业互联网产业联盟"],"explanation":"","stemKey":"aii是国际上颇具代表性的产业联盟之一其全称是什么"},{"id":"A6D941A6-CBEA-4C0C-96B4-ECCD1F913579","source":"复习题1","type":"单选题","stem":"德国RAMI 4.0更侧重于（ ）的管理，采用的是分层的基本安全管理思路（在工业互联网安全框架的设计过程中可借鉴这一思路），并且从实施的角度将管理与技术相结合，更好地指导工业互联网企业部署安全实施。","options":[{"key":"A","text":"进程"},{"key":"B","text":"防护对象"},{"key":"C","text":"系统"},{"key":"D","text":"执行机构"}],"answer":"B","answerTexts":["防护对象"],"explanation":"","stemKey":"德国rami40更侧重于的管理采用的是分层的基本安全管理思路在工业互联网安全框架的设计过程中可借鉴这一思路并且从实施的角度将管理与技术相结合更好地指导工业互联网企业部署安全实施"},{"id":"FDAB63AA-478A-4FAC-B72A-4A7A92704717","source":"复习题1","type":"单选题","stem":"中国工业互联网产业联盟于2020年4月发布了《工业互联网体系架构（版本2.0)》，指出工业互联网体系架构由网络、平台和（ ）三部分组成。","options":[{"key":"A","text":"安全"},{"key":"B","text":"产业"},{"key":"C","text":"运营"},{"key":"D","text":"智慧"}],"answer":"A","answerTexts":["安全"],"explanation":"","stemKey":"中国工业互联网产业联盟于2020年4月发布了工业互联网体系架构版本20指出工业互联网体系架构由网络平台和三部分组成"},{"id":"0CA354D8-E9AA-4076-AD31-AA0DB29A2064","source":"复习题1","type":"单选题","stem":"《关于深化“互联网＋先进制造业”发展工业互联网的指导意见》提出“三步走战略”，即到2020年初步建立工业互联网安全保障体系，到2025年基本建立起较为完备可靠的工业互联网安全保障体系，到（ ）年安全保障能力全面提升。","options":[{"key":"A","text":"2030"},{"key":"B","text":"2035"},{"key":"C","text":"2037"},{"key":"D","text":"2040"}],"answer":"B","answerTexts":["2035"],"explanation":"","stemKey":"关于深化互联网+先进制造业发展工业互联网的指导意见提出三步走战略即到2020年初步建立工业互联网安全保障体系到2025年基本建立起较为完备可靠的工业互联网安全保障体系到年安全保障能力全面提升"},{"id":"BE5508CA-E63A-47CC-B06A-5BEF4DAD1C93","source":"复习题1","type":"单选题","stem":"工业互联网标准体系包括基础共性、总体、（ ）三大类标准。","options":[{"key":"A","text":"安全"},{"key":"B","text":"产业"},{"key":"C","text":"运营"},{"key":"D","text":"应用"}],"answer":"D","answerTexts":["应用"],"explanation":"","stemKey":"工业互联网标准体系包括基础共性总体三大类标准"},{"id":"D172D2FA-1715-4802-AFA8-4A4DDC081350","source":"复习题1","type":"单选题","stem":"工业互联网平台作为（ ）的中心，在工业互联网体系结构中异常重要，支持在工业制造过程中全流程、全生命周期、全产业链的智能管理和控制。","options":[{"key":"A","text":"设备运行"},{"key":"B","text":"数据处理"},{"key":"C","text":"上位机系统"},{"key":"D","text":"工业资源分配"}],"answer":"D","answerTexts":["工业资源分配"],"explanation":"","stemKey":"工业互联网平台作为的中心在工业互联网体系结构中异常重要支持在工业制造过程中全流程全生命周期全产业链的智能管理和控制"},{"id":"0AA62F79-1C49-4B70-BBFF-B0B7D1CACD4A","source":"复习题1","type":"单选题","stem":"工业互联网在建立后可以衍生出一种新型的“工业互联网产业模式”其本质是机器、数据、人三要素融合推动制造范式变革所呈现的外部（ ）特征。","options":[{"key":"A","text":"动态"},{"key":"B","text":"静态"},{"key":"C","text":"典型"},{"key":"D","text":"普遍"}],"answer":"A","answerTexts":["动态"],"explanation":"","stemKey":"工业互联网在建立后可以衍生出一种新型的工业互联网产业模式其本质是机器数据人三要素融合推动制造范式变革所呈现的外部特征"},{"id":"FF0E8D8E-D4A2-4B14-BDDF-AF2D5B6AE4D4","source":"复习题1","type":"单选题","stem":"对象标识符（Object Identifier，OID）是由ISO/IEC、ITU-T两大国际标准化组织共同提出的标识机制，采用（ ）结构对对象进行全球无歧义、唯一命名，一旦命名，该名称终生有效。","options":[{"key":"A","text":"分散设计"},{"key":"B","text":"协同设计"},{"key":"C","text":"分层树形"},{"key":"D","text":"数据中心"}],"answer":"C","answerTexts":["分层树形"],"explanation":"","stemKey":"对象标识符objectidentifieroid是由iso/iecitut两大国际标准化组织共同提出的标识机制采用结构对对象进行全球无歧义唯一命名一旦命名该名称终生有效"},{"id":"E7D9DFD5-5C0A-4EE4-9698-9F17FFD457F2","source":"复习题1","type":"单选题","stem":"平台层是工业互联网平台的核心，它是于工业（ ）架构搭建的。","options":[{"key":"A","text":"laaS"},{"key":"B","text":"Linux"},{"key":"C","text":"Ubuntu"},{"key":"D","text":"Paas"}],"answer":"D","answerTexts":["Paas"],"explanation":"","stemKey":"平台层是工业互联网平台的核心它是于工业架构搭建的"},{"id":"3AF73412-0559-44DA-BBB2-4B421AF1F2E6","source":"复习题1","type":"单选题","stem":"工业领域的安全通常包括（ ）安全、功能安全和物理安全三大类。","options":[{"key":"A","text":"信息"},{"key":"B","text":"系统"},{"key":"C","text":"数据"},{"key":"D","text":"运行"}],"answer":"A","answerTexts":["信息"],"explanation":"","stemKey":"工业领域的安全通常包括安全功能安全和物理安全三大类"},{"id":"91FCEDD4-581D-486D-B4B9-AC8F4C5EA986","source":"复习题1","type":"单选题","stem":"协同化制造贯穿产品的设计、制造和销售各个环节，主要应用模式包括：（ ）、云制造、供应链协同。","options":[{"key":"A","text":"分散设计"},{"key":"B","text":"协同设计"},{"key":"C","text":"集中设计"},{"key":"D","text":"数据中心"}],"answer":"B","answerTexts":["协同设计"],"explanation":"","stemKey":"协同化制造贯穿产品的设计制造和销售各个环节主要应用模式包括云制造供应链协同"},{"id":"55534AB6-EFFF-43BD-9BD3-CC306D8521F0","source":"复习题1","type":"单选题","stem":"1999年,（ ）Auto-ID中心率先提出建立在物品编码、无线射频技术和互联网基础上的物联网概念。","options":[{"key":"A","text":"美国"},{"key":"B","text":"中国"},{"key":"C","text":"德国"},{"key":"D","text":"日本"}],"answer":"A","answerTexts":["美国"],"explanation":"","stemKey":"1999年autoid中心率先提出建立在物品编码无线射频技术和互联网基础上的物联网概念"},{"id":"01B4439D-4FE7-48DD-86F3-8607F77E848D","source":"复习题1","type":"单选题","stem":"移动互联网结合了移动通信设备和（ ）的优势，是两者相互融合所产生的通信网络。","options":[{"key":"A","text":"局域网"},{"key":"B","text":"广域网"},{"key":"C","text":"互联网"},{"key":"D","text":"城域网"}],"answer":"C","answerTexts":["互联网"],"explanation":"","stemKey":"移动互联网结合了移动通信设备和的优势是两者相互融合所产生的通信网络"},{"id":"1111C2B5-086A-46C5-BF4F-9B69894200D9","source":"复习题1","type":"单选题","stem":"（ ）是一种充分使用网络边缘端的网络、存储、计算等资源来对边缘数据进行感知、分析、处理，进而就近为用户提供实时服务的新型计算模式，可作为云计算的有效补充，与云计算协同工作，共同为用户提供性能更优的服务","options":[{"key":"A","text":"边缘计算技术"},{"key":"B","text":"网格计算"},{"key":"C","text":"星群"},{"key":"D","text":"GPGPU技术"}],"answer":"A","answerTexts":["边缘计算技术"],"explanation":"","stemKey":"是一种充分使用网络边缘端的网络存储计算等资源来对边缘数据进行感知分析处理进而就近为用户提供实时服务的新型计算模式可作为云计算的有效补充与云计算协同工作共同为用户提供性能更优的服务"},{"id":"8838109F-4605-46A1-B01A-38E52AAD3375","source":"复习题1","type":"单选题","stem":"现场总线控制系统（ ）是由DCS和PLC发展而来的控制系统技术，其核心是现场总线技术。","options":[{"key":"A","text":"FCS"},{"key":"B","text":"BCS"},{"key":"C","text":"CCS"},{"key":"D","text":"CS"}],"answer":"A","answerTexts":["FCS"],"explanation":"","stemKey":"现场总线控制系统是由dcs和plc发展而来的控制系统技术其核心是现场总线技术"},{"id":"F65A625D-D9E8-4347-9BB4-0246F2927FD1","source":"复习题1","type":"单选题","stem":"工业互联网环境下的（ ）是数据采集的新技术手段，已成为智能时代工业控制过程数据采集的核心技术，是基于工业互联网的新型工业控制系统发展的关键技术。","options":[{"key":"A","text":"数据智能感知采集技术"},{"key":"B","text":"机器学习"},{"key":"C","text":"神经网络"},{"key":"D","text":"智能化判断推理"}],"answer":"A","answerTexts":["数据智能感知采集技术"],"explanation":"","stemKey":"工业互联网环境下的是数据采集的新技术手段已成为智能时代工业控制过程数据采集的核心技术是基于工业互联网的新型工业控制系统发展的关键技术"},{"id":"119D8E9D-40F0-49C8-876A-8AA5DC18EB32","source":"复习题1","type":"单选题","stem":"目前，较为公认的云计算服务模式主要包括：软件即服务、平台即服务及基础设施即服务三种。其中软件即服务的缩写是（ ）","options":[{"key":"A","text":"SaaS"},{"key":"B","text":"PaaS"},{"key":"C","text":"IaaS"},{"key":"D","text":"AaaS"}],"answer":"A","answerTexts":["SaaS"],"explanation":"","stemKey":"目前较为公认的云计算服务模式主要包括软件即服务平台即服务及基础设施即服务三种其中软件即服务的缩写是"},{"id":"946CADFD-6F3B-4F84-A075-C4D49822E927","source":"复习题1","type":"单选题","stem":"RFID的全称是（ ）","options":[{"key":"A","text":"无线射频识别技术"},{"key":"B","text":"生物计量识别技术"},{"key":"C","text":"语音识别技术"},{"key":"D","text":"光符号识别技术"}],"answer":"A","answerTexts":["无线射频识别技术"],"explanation":"","stemKey":"rfid的全称是"},{"id":"3494B9E9-297E-4311-8864-7964CCC37C63","source":"复习题1","type":"单选题","stem":"天地一体化信息网络包括技术体制和（ ）两大方面。","options":[{"key":"A","text":"天基骨干网"},{"key":"B","text":"多层面安全防护"},{"key":"C","text":"用户终端网"},{"key":"D","text":"网络系统设施"}],"answer":"D","answerTexts":["网络系统设施"],"explanation":"","stemKey":"天地一体化信息网络包括技术体制和两大方面"},{"id":"1AF49426-EF90-4363-BEB1-1A046F472F31","source":"复习题1","type":"单选题","stem":"P2P技术中每台计算机扮演（ ）角色","options":[{"key":"A","text":"客户机"},{"key":"B","text":"服务器"},{"key":"C","text":"既是客户机，又是服务器"},{"key":"D","text":"不确定"}],"answer":"C","answerTexts":["既是客户机，又是服务器"],"explanation":"","stemKey":"p2p技术中每台计算机扮演角色"},{"id":"5D634674-9E36-4C97-93A2-D2F165926E5D","source":"复习题1","type":"单选题","stem":"RSS又称（ ），是一种应用于信息服务站点的简单 XML技术。","options":[{"key":"A","text":"离散发布技术"},{"key":"B","text":"网络爬虫"},{"key":"C","text":"可扩展标记语言"},{"key":"D","text":"聚合内容技术"}],"answer":"D","answerTexts":["聚合内容技术"],"explanation":"","stemKey":"rss又称是一种应用于信息服务站点的简单xml技术"},{"id":"DE1383D0-A799-4FED-9168-F074B21F1DC7","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统是以企业为中心构建面向过程监控、生产管理和（ ）的一体化应用平台。","options":[{"key":"A","text":"经营决策"},{"key":"B","text":"数据分析"},{"key":"C","text":"结果预测"},{"key":"D","text":"人员调度"}],"answer":"A","answerTexts":["经营决策"],"explanation":"","stemKey":"supos工业操作系统是以企业为中心构建面向过程监控生产管理和的一体化应用平台"},{"id":"6945CD90-98C8-4639-871D-FA1685139BC2","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统基于工业（ ）技术融合，将大量工业技术原理、行业知识、基础工艺、模型工具规则化、软件化、模块化，并构建为可重复使用的平台内置微服务组件。","options":[{"key":"A","text":"1T"},{"key":"B","text":"3T"},{"key":"C","text":"5T"},{"key":"D","text":"7T"}],"answer":"C","answerTexts":["5T"],"explanation":"","stemKey":"supos工业操作系统基于工业技术融合将大量工业技术原理行业知识基础工艺模型工具规则化软件化模块化并构建为可重复使用的平台内置微服务组件"},{"id":"C32A2C7F-0F26-4C3F-8765-05B37F59A912","source":"复习题1","type":"单选题","stem":"在采集器连接指定类型的设备时，需在（ ）中添加对应类型驱动的实例。","options":[{"key":"A","text":"信息管理"},{"key":"B","text":"驱动管理"},{"key":"C","text":"架构管理"},{"key":"D","text":"源点管理"}],"answer":"D","answerTexts":["源点管理"],"explanation":"","stemKey":"在采集器连接指定类型的设备时需在中添加对应类型驱动的实例"},{"id":"6DAA230B-2476-4A90-A696-B434443FA557","source":"复习题1","type":"单选题","stem":"（ ）是SupOS的数据接入中最小的数据载体，它用于管理每个源点的测点信息。","options":[{"key":"A","text":"标签"},{"key":"B","text":"源点"},{"key":"C","text":"寄存器"},{"key":"D","text":"组织"}],"answer":"A","answerTexts":["标签"],"explanation":"","stemKey":"是supos的数据接入中最小的数据载体它用于管理每个源点的测点信息"},{"id":"079BE75F-F96F-4929-8C2D-F657A8862A0A","source":"复习题1","type":"单选题","stem":"SupOS作为“共创•共享”的创新应用服务平台，服务于全球工业企业，未来重心是构建能够根据企业发展需求动态生长的（ ）。","options":[{"key":"A","text":"智慧大脑"},{"key":"B","text":"互联平台"},{"key":"C","text":"上位机"},{"key":"D","text":"APP生态系统"}],"answer":"D","answerTexts":["APP生态系统"],"explanation":"","stemKey":"supos作为共创•共享的创新应用服务平台服务于全球工业企业未来重心是构建能够根据企业发展需求动态生长的"},{"id":"496DFDE9-F681-45C9-AB7C-84A1C0710003","source":"复习题1","type":"单选题","stem":"SupOS（ ）支持分布式集群部署，提供了面向对象结构的数字化工厂模型构建方法，可对多元数据进行清洗、重组和标准化处理.","options":[{"key":"A","text":"工业数据湖"},{"key":"B","text":"边缘计算"},{"key":"C","text":"信息全集成"},{"key":"D","text":"数据建模。"}],"answer":"A","answerTexts":["工业数据湖"],"explanation":"","stemKey":"supos支持分布式集群部署提供了面向对象结构的数字化工厂模型构建方法可对多元数据进行清洗重组和标准化处理"},{"id":"353D6F28-2425-4E8B-B216-B7F1401AFAD8","source":"复习题1","type":"单选题","stem":"用户需在操作系统环境下使用Chrome（ ）及以上版本浏览器访问SupOS。","options":[{"key":"A","text":"V84"},{"key":"B","text":"V83"},{"key":"C","text":"V82"},{"key":"D","text":"V80"}],"answer":"A","answerTexts":["V84"],"explanation":"","stemKey":"用户需在操作系统环境下使用chrome及以上版本浏览器访问supos"},{"id":"BE45292B-161C-4102-A084-A412FCB87062","source":"复习题1","type":"单选题","stem":"SupOS工业操作系统以工厂（ ）为突破口，实现生产控制、生产管理、企业经营等多维、多元数据的融合应用，提供对象模型建模、智能APP组态开发、智慧决策和分析服务。","options":[{"key":"A","text":"数据集成"},{"key":"B","text":"全信息集成"},{"key":"C","text":"设备集成"},{"key":"D","text":"MES"}],"answer":"B","answerTexts":["全信息集成"],"explanation":"","stemKey":"supos工业操作系统以工厂为突破口实现生产控制生产管理企业经营等多维多元数据的融合应用提供对象模型建模智能app组态开发智慧决策和分析服务"},{"id":"874876AD-4B7D-454E-B233-151891002B6A","source":"复习题1","type":"单选题","stem":"工厂数字化建模主要包括对象模型的管理、工厂生产架构建立和行政组织架构管理等，从而实现工厂数据流、信息流和（ ）的传递。","options":[{"key":"A","text":"生产流"},{"key":"B","text":"计划流"},{"key":"C","text":"控制流"},{"key":"D","text":"业务流"}],"answer":"D","answerTexts":["业务流"],"explanation":"","stemKey":"工厂数字化建模主要包括对象模型的管理工厂生产架构建立和行政组织架构管理等从而实现工厂数据流信息流和的传递"},{"id":"089E4630-766B-476B-9F57-5890BC6B5B16","source":"复习题1","type":"单选题","stem":"（ ）的驱动提供异构系统的数据接入能力，支持丰富的工业协议驱动，如：OPC DA、OPC AE、IEC 104、MODBUS TCP、BACNet、SQL、视频（海康、大华）等。","options":[{"key":"A","text":"SupOS"},{"key":"B","text":"supCollector"},{"key":"C","text":"上位机"},{"key":"D","text":"MES系统"}],"answer":"B","answerTexts":["supCollector"],"explanation":"","stemKey":"的驱动提供异构系统的数据接入能力支持丰富的工业协议驱动如opcdaopcaeiec104modbustcpbacnetsql视频海康大华等"},{"id":"BB3A3C92-E1BD-4E68-B05B-EBDFBD36FE7F","source":"复习题1","type":"单选题","stem":"（ ）软件主要用于在产品生产现场将产品从抽象的描述转换成具体的产品。","options":[{"key":"A","text":"生产制造类"},{"key":"B","text":"嵌入式"},{"key":"C","text":"维修服务"},{"key":"D","text":"管理"}],"answer":"A","answerTexts":["生产制造类"],"explanation":"","stemKey":"软件主要用于在产品生产现场将产品从抽象的描述转换成具体的产品"},{"id":"542CBE26-A3C9-4FD2-8532-42E67EC77A05","source":"复习题1","type":"单选题","stem":"（ ）是一种基于模型的设计范式，是方法而不是软件。","options":[{"key":"A","text":"CAD"},{"key":"B","text":"PDM"},{"key":"C","text":"EDA"},{"key":"D","text":"MBSE"}],"answer":"D","answerTexts":["MBSE"],"explanation":"","stemKey":"是一种基于模型的设计范式是方法而不是软件"},{"id":"68B7F959-353E-48F5-A1C1-6C2C0B074203","source":"复习题1","type":"单选题","stem":"工业APP开发的主体不包括（ ）","options":[{"key":"A","text":"IT人员"},{"key":"B","text":"工业人员"},{"key":"C","text":"数据科学家"},{"key":"D","text":"教师"}],"answer":"D","answerTexts":["教师"],"explanation":"","stemKey":"工业app开发的主体不包括"},{"id":"B875BC56-1EDF-4ED6-B4C8-FE3EEE1AC04A","source":"复习题1","type":"单选题","stem":"基于微服务开发工业APP的模式不包括（ ）","options":[{"key":"A","text":"聚合器微服务设计模式"},{"key":"B","text":"嵌入式设计模式"},{"key":"C","text":"链式微服务设计模式"},{"key":"D","text":"共享数据微服务设计模式"}],"answer":"B","answerTexts":["嵌入式设计模式"],"explanation":"","stemKey":"基于微服务开发工业app的模式不包括"},{"id":"C6E15DB5-5B53-4B41-903E-5ADEDD4B1728","source":"复习题1","type":"单选题","stem":"（ ）是指用计算机辅助求解分析复杂工程和产品的结构力学性能。","options":[{"key":"A","text":"CAD"},{"key":"B","text":"CAE"},{"key":"C","text":"CAM"},{"key":"D","text":"PLM"}],"answer":"B","answerTexts":["CAE"],"explanation":"","stemKey":"是指用计算机辅助求解分析复杂工程和产品的结构力学性能"},{"id":"8FC75E2C-66CC-4942-BC14-137ECEAD21D5","source":"复习题1","type":"单选题","stem":"工业软件可分为研发设计类、生产制造类、维修服务类、运行控制类、（ ）类。","options":[{"key":"A","text":"经营管理"},{"key":"B","text":"协调控制"},{"key":"C","text":"经济生产"},{"key":"D","text":"资源规划"}],"answer":"A","answerTexts":["经营管理"],"explanation":"","stemKey":"工业软件可分为研发设计类生产制造类维修服务类运行控制类类"},{"id":"E79317EF-4DA9-4F29-BAC9-8196B46FA611","source":"复习题1","type":"单选题","stem":"PLC的主要发展趋势特点不包括（ ）","options":[{"key":"A","text":"实现智能检测"},{"key":"B","text":"相应快"},{"key":"C","text":"实现网络通信"},{"key":"D","text":"大体积抗风沙"}],"answer":"D","answerTexts":["大体积抗风沙"],"explanation":"","stemKey":"plc的主要发展趋势特点不包括"},{"id":"65D820CD-1E93-4D8A-9643-5606059AF273","source":"复习题1","type":"单选题","stem":"2019年《工业物联网平台魔法象限》评选的平台厂家不包括（ ）","options":[{"key":"A","text":"PTC"},{"key":"B","text":"IBM"},{"key":"C","text":"ROOTCLOUD"},{"key":"D","text":"HUAWEI"}],"answer":"D","answerTexts":["HUAWEI"],"explanation":"","stemKey":"2019年工业物联网平台魔法象限评选的平台厂家不包括"},{"id":"17B38195-DD40-4397-A2AB-26CD2A0B310F","source":"复习题1","type":"单选题","stem":"5G技术的速相当于4G速率的（ ）倍","options":[{"key":"A","text":"2"},{"key":"B","text":"5"},{"key":"C","text":"10"},{"key":"D","text":"20"}],"answer":"D","answerTexts":["20"],"explanation":"","stemKey":"5g技术的速相当于4g速率的倍"},{"id":"51332164-37DE-4DEC-864F-33BB5C3A8F2E","source":"复习题1","type":"单选题","stem":"国内外工业互联网安全的发展现状，主要通过政府层面、（ ）层面和标准层面来梳理","options":[{"key":"A","text":"安全联盟"},{"key":"B","text":"工程联盟"},{"key":"C","text":"产业联盟"},{"key":"D","text":"资本联盟"}],"answer":"C","answerTexts":["产业联盟"],"explanation":"","stemKey":"国内外工业互联网安全的发展现状主要通过政府层面层面和标准层面来梳理"},{"id":"2A23EA89-9D20-417B-B798-6099F8456CF2","source":"复习题1","type":"单选题","stem":"工业智能技术中控制层的产品不包括（ ）","options":[{"key":"A","text":"工控机"},{"key":"B","text":"阀门"},{"key":"C","text":"PLC"},{"key":"D","text":"CNC系统"}],"answer":"B","answerTexts":["阀门"],"explanation":"","stemKey":"工业智能技术中控制层的产品不包括"},{"id":"FE9D9170-AE73-4A58-80C9-ED3366A382D4","source":"复习题1","type":"单选题","stem":"（ ）技术目的是将来自不通数据源的信息进行建模，用于实现多学科、纬度的分析。","options":[{"key":"A","text":"数字孪生"},{"key":"B","text":"人工智能"},{"key":"C","text":"5G通信"},{"key":"D","text":"边缘计算"}],"answer":"A","answerTexts":["数字孪生"],"explanation":"","stemKey":"技术目的是将来自不通数据源的信息进行建模用于实现多学科纬度的分析"},{"id":"822C5FDB-8539-4B0C-B119-4F41C83D99A2","source":"复习题1","type":"单选题","stem":"国家针对工业互联网初步已经实现的布局目标为：有体系、（ ）、有应用、覆盖全国。","options":[{"key":"A","text":"有流量"},{"key":"B","text":"有规模"},{"key":"C","text":"速度快"},{"key":"D","text":"注册量大"}],"answer":"A","answerTexts":["有流量"],"explanation":"","stemKey":"国家针对工业互联网初步已经实现的布局目标为有体系有应用覆盖全国"},{"id":"82BC6251-4E6C-44A9-99F4-087323F41C76","source":"复习题1","type":"单选题","stem":"GPS在物流中体现的总体作用包含车辆跟踪调度、实时调度、（ ）、用户服务功能","options":[{"key":"A","text":"路线规划"},{"key":"B","text":"用户注册"},{"key":"C","text":"报警"},{"key":"D","text":"控制车辆"}],"answer":"C","answerTexts":["报警"],"explanation":"","stemKey":"gps在物流中体现的总体作用包含车辆跟踪调度实时调度用户服务功能"},{"id":"CBCAEB94-A7C2-4DE0-BE4F-B9EA9420120F","source":"复习题1","type":"单选题","stem":"工业互联网是新一代信息技术与制造业深度融合的产物，通过对人、机、物的全面互联，构建起全要素、全（ ）、全价值链连接的新型生产制造和服务体系。","options":[{"key":"A","text":"产业链"},{"key":"B","text":"生态链"},{"key":"C","text":"供应链"},{"key":"D","text":"资本体系"}],"answer":"A","answerTexts":["产业链"],"explanation":"","stemKey":"工业互联网是新一代信息技术与制造业深度融合的产物通过对人机物的全面互联构建起全要素全全价值链连接的新型生产制造和服务体系"},{"id":"4B90A164-BC85-4BD6-AD26-6A3AC1861843","source":"复习题1","type":"单选题","stem":"工业机器人的关键零部件中，以减速器、伺服电机和（ ）为主。","options":[{"key":"A","text":"集成电路"},{"key":"B","text":"机械臂"},{"key":"C","text":"存储器"},{"key":"D","text":"控制器"}],"answer":"D","answerTexts":["控制器"],"explanation":"","stemKey":"工业机器人的关键零部件中以减速器伺服电机和为主"},{"id":"9CABAD69-46FC-4E83-9CC3-E743A5858ADF","source":"复习题1","type":"单选题","stem":"案例中某炼化企业要解决的仪控设备管理包括存在多种无效报警信息、设备检修维护难预测、还有什么","options":[{"key":"A","text":"工人经验不足"},{"key":"B","text":"存在“信息孤岛”"},{"key":"C","text":"安全性不足"},{"key":"D","text":"能源利用率低"}],"answer":"B","answerTexts":["存在“信息孤岛”"],"explanation":"","stemKey":"案例中某炼化企业要解决的仪控设备管理包括存在多种无效报警信息设备检修维护难预测还有什么"},{"id":"F37C07EB-296D-416C-9154-D5A542A9F3B9","source":"复习题1","type":"单选题","stem":"5G智慧港口安全方案不包括什么","options":[{"key":"A","text":"基于“云-网-边-端”安全治理模式"},{"key":"B","text":"面向业务软件定义安全"},{"key":"C","text":"保证港口业务安全开展"},{"key":"D","text":"引入人工智能安全方案"}],"answer":"D","answerTexts":["引入人工智能安全方案"],"explanation":"","stemKey":"5g智慧港口安全方案不包括什么"},{"id":"0271820C-E93E-4244-8A7F-78DA15CE9A7B","source":"复习题1","type":"单选题","stem":"案例中某造纸工厂采用基于什么工业互联网架构。","options":[{"key":"A","text":"M.IoT+ Apps"},{"key":"B","text":"SupOS+Apps"},{"key":"C","text":"阿里云+Apps"},{"key":"D","text":"COSMOPlat+ Apps"}],"answer":"B","answerTexts":["SupOS+Apps"],"explanation":"","stemKey":"案例中某造纸工厂采用基于什么工业互联网架构"},{"id":"06C94905-EBAD-4B13-9336-35A16A8DDEAD","source":"复习题1","type":"单选题","stem":"智慧水务运营管控平台系统架构包括统一上云、智能分析与故障预警、什么、提升后市场效益。","options":[{"key":"A","text":"全程可视化"},{"key":"B","text":"数字模拟"},{"key":"C","text":"快速传输系统"},{"key":"D","text":"数据分析平台"}],"answer":"A","answerTexts":["全程可视化"],"explanation":"","stemKey":"智慧水务运营管控平台系统架构包括统一上云智能分析与故障预警什么提升后市场效益"},{"id":"A4196720-EA24-4058-AC10-77FF63D3A1DD","source":"复习题1","type":"单选题","stem":"统一上云的运维方式，实现了移动化、数字化、什么的管理。","options":[{"key":"A","text":"系统化"},{"key":"B","text":"快速化"},{"key":"C","text":"智能化"},{"key":"D","text":"集中化"}],"answer":"D","answerTexts":["集中化"],"explanation":"","stemKey":"统一上云的运维方式实现了移动化数字化什么的管理"},{"id":"FCCDCCF4-A176-473D-BA96-D494F384E204","source":"复习题1","type":"单选题","stem":"案例中日用品制造企业进行了工业互联网技术改造，对现有设备自动化改造或增加传感器，实时数据感知、数据分析，实现了什么","options":[{"key":"A","text":"分布式计算"},{"key":"B","text":"设备智能控制"},{"key":"C","text":"智能计算"},{"key":"D","text":"生产状态监控"}],"answer":"D","answerTexts":["生产状态监控"],"explanation":"","stemKey":"案例中日用品制造企业进行了工业互联网技术改造对现有设备自动化改造或增加传感器实时数据感知数据分析实现了什么"},{"id":"2EDA788D-3C59-43D1-8E6F-2D3629F5A763","source":"复习题1","type":"单选题","stem":"哪个选项是5G智慧港口改造的主要场景之一。","options":[{"key":"A","text":"远程实时操控"},{"key":"B","text":"AI技术运用"},{"key":"C","text":"数字孪生技术"},{"key":"D","text":"身份认证"}],"answer":"A","answerTexts":["远程实时操控"],"explanation":"","stemKey":"哪个选项是5g智慧港口改造的主要场景之一"},{"id":"34EBCF19-D47D-47F5-BCEC-8A82331D10C3","source":"复习题2","type":"判断题","stem":"实现智能制造的核心是工业互联网。（√）","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"实现智能制造的核心是工业互联网√"},{"id":"71C22BF9-5946-4944-B088-53295CE235E2","source":"复习题2","type":"判断题","stem":"数据是区别于传统工业生产体系的本质特征。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"数据是区分传统工业生产系统的基本特征，是工业互联网和制造业革命的基石。","stemKey":"数据是区别于传统工业生产体系的本质特征"},{"id":"40CD927C-972B-4BE9-B2C8-A2B3BBC5768D","source":"复习题2","type":"判断题","stem":"2019年8月，AII发布《工业互联网标准体系（版本2.0）》，形成了指导国家、社会、产业、企业等多层面推进工业互联网建设和应用的一整套综合性体系框架。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"2019年8月aii发布工业互联网标准体系版本20形成了指导国家社会产业企业等多层面推进工业互联网建设和应用的一整套综合性体系框架"},{"id":"31745710-6433-4D75-AD96-18CF649D7334","source":"复习题2","type":"判断题","stem":"西门子、博世和蒂森克虏伯的专家在交流时都提到，工业互联网的核心是连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"来自西门子、博世和蒂森克虏伯的专家在沟通中表示，工业互联网的核心是连接设备、生产线、工厂、供应商、产品和客户。","stemKey":"西门子博世和蒂森克虏伯的专家在交流时都提到工业互联网的核心是连接"},{"id":"F20E41AD-216B-4A89-B672-50383D71D3EC","source":"复习题2","type":"判断题","stem":"工业4.0是以自动化为主导的第四次工业革命。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业4.0是以智能制造（智能化）为主导的第四次工业革命。","stemKey":"工业40是以自动化为主导的第四次工业革命"},{"id":"6E4BECAD-65BD-4FD7-B3BF-B59E98A13678","source":"复习题2","type":"判断题","stem":"Ecode 编码结构由版本（Version，V）、编码体系标识（Numbering System Identifier，NSI）及主码（Master Data code，MD）组成。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"ecode编码结构由版本versionv编码体系标识numberingsystemidentifiernsi及主码masterdatacodemd组成"},{"id":"DD6AE2F7-22CC-4B5E-8C91-F40F9F1938BC","source":"复习题2","type":"判断题","stem":"工业互联网安全以系统为核心，包含安全态势感知控制、安全防护数字模型、安全决策优化三个基本层次。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"工业互联网安全以系统为核心包含安全态势感知控制安全防护数字模型安全决策优化三个基本层次"},{"id":"1A7B2421-EBBE-4F55-A0F2-B02D682B3E12","source":"复习题2","type":"判断题","stem":"网络与联接标准主要包括工厂内网络、工厂外网络、工业设备／产品联网、网络设备、网络资源管理、互联互通等标准。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"网络与联接标准主要包括工厂内网络工厂外网络工业设备/产品联网网络设备网络资源管理互联互通等标准"},{"id":"AC2575FC-88AD-4E1C-97E4-735C1768D33B","source":"复习题2","type":"判断题","stem":"工业互联网平台主要包括六个方向的关键技术，分别是数据采集技术、IaaS技术、平台赋能技术、数据管理技术、工业微服务技术以及工业互联网安全技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"工业互联网平台主要包括六个方向的关键技术分别是数据采集技术iaas技术平台赋能技术数据管理技术工业微服务技术以及工业互联网安全技术"},{"id":"4557C867-A0F6-43D8-BC75-A4825B3D79D9","source":"复习题2","type":"判断题","stem":"平台层是工业互联网平台的核心。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"平台层是工业互联网平台的核心"},{"id":"59BDFC0B-4C52-4DAA-BF09-2BD91FC8DA43","source":"复习题2","type":"判断题","stem":"网络互联是指通过有线、无线方式，将工业互联网体系相关的人、机、物以及企业上下游、智能产品、用户等全要素连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"网络互联是指通过有线无线方式将工业互联网体系相关的人机物以及企业上下游智能产品用户等全要素连接"},{"id":"71CE786B-8E32-4868-AECA-D08645ACBE29","source":"复习题2","type":"判断题","stem":"网络系统的互操作性涉及四个层面：技术级互操作、语法级互操作、兼容性操作和语义级互操作。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"网络系统的互操作性涉及四个层面技术级互操作语法级互操作兼容性操作和语义级互操作"},{"id":"A1A9266C-CC1F-41F1-8A07-6EB159B1D4AA","source":"复习题2","type":"判断题","stem":"工业互联网平台的最基本功能是数据采集。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"工业互联网平台的最基本功能是数据采集"},{"id":"D248DC57-40EC-4AD0-88A3-30BCCBEC2DCE","source":"复习题2","type":"判断题","stem":"现场总线控制系统FCS主要有五种类型：数字控制、存储分配控制、物料经营控制、批量过程控制、连续过程控制。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"现场总线控制系统fcs主要有五种类型数字控制存储分配控制物料经营控制批量过程控制连续过程控制"},{"id":"EB350601-CBB9-40B4-BB48-717D71AAD6FC","source":"复习题2","type":"判断题","stem":"DES加密算法是非对称性加密算法。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"des加密算法是非对称性加密算法"},{"id":"8BEB57DD-A4C5-450D-8924-8415C3115198","source":"复习题2","type":"判断题","stem":"移动互联网被普遍认为是继计算机、互联网和移动通信后引领信息产业革命的新一次浪潮。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"移动互联网被普遍认为是继计算机互联网和移动通信后引领信息产业革命的新一次浪潮"},{"id":"61B8CDAB-261C-44A3-8F7E-02900BDD2DFF","source":"复习题2","type":"判断题","stem":"当前，工业控制系统的数据采集、传输与处理基本上遵循了“数据采集一数据传输一数据分析与逻辑控制”的应用模式。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"当前工业控制系统的数据采集传输与处理基本上遵循了数据采集一数据传输一数据分析与逻辑控制的应用模式"},{"id":"9CA250A7-66F7-4993-891B-2F93E99E7AFD","source":"复习题2","type":"判断题","stem":"RSS又称离散发布技术，是一种应用于信息服务站点的简单 XML技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"rss又称离散发布技术是一种应用于信息服务站点的简单xml技术"},{"id":"E27152E9-1253-42A0-B7D5-6802257BC08C","source":"复习题2","type":"判断题","stem":"P2P技术中每台计算机扮演客户机角色。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"p2p技术中每台计算机扮演客户机角色"},{"id":"E858A9C3-7968-4E9F-B13D-21DFF2FB6FA3","source":"复习题2","type":"判断题","stem":"云计算技术采用“无共享”架构，各节点相互独立且资源可自我满足，因此系统内不存在资源争夺问题，可扩展性得到了保证。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"云计算技术采用无共享架构各节点相互独立且资源可自我满足因此系统内不存在资源争夺问题可扩展性得到了保证"},{"id":"AC8EDF3B-2416-477D-A718-FD67CA516C29","source":"复习题2","type":"判断题","stem":"谷歌两步验证属于一次性口令。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"谷歌两步验证属于一次性口令"},{"id":"60D7CBDB-6925-41E5-996C-2A8DF1B6AB8A","source":"复习题2","type":"判断题","stem":"计算机辅助设计的缩写是CAD。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"计算机辅助设计的缩写是cad"},{"id":"5390807A-D3BC-4AD0-B25B-5546E181C20F","source":"复习题2","type":"判断题","stem":"ICC是中国工业互联网产业联盟的英文缩写。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"中国工业互联网产业联盟的英文缩写是AII，ICC不是其缩写。","stemKey":"icc是中国工业互联网产业联盟的英文缩写"},{"id":"8049A6B9-5FA4-4DB7-AECD-1A1D6B3DEB2A","source":"复习题2","type":"判断题","stem":"从一开始，工业网络技术就是一门跨学科技术和集成技术。其发展趋势为继续与边缘计算、区块链和新一代人工智能等新兴科学技术相融合，以不断改善工业互联网的技术体系。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"从一开始工业网络技术就是一门跨学科技术和集成技术其发展趋势为继续与边缘计算区块链和新一代人工智能等新兴科学技术相融合以不断改善工业互联网的技术体系"},{"id":"38D8276E-7650-4893-B229-B31413238A65","source":"复习题2","type":"判断题","stem":"从架构上看，SAP HANA平台主要包括接入层、数据层和应用层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"接入层通过Replication Server等模块集成数据，数据层以HANA Database为核心，应用层通过SQL等接口访问应用。","stemKey":"从架构上看saphana平台主要包括接入层数据层和应用层"},{"id":"A7281C25-F806-4FD6-8082-AD25BB2F06BC","source":"复习题2","type":"判断题","stem":"目前美的M.IoT平台已接入约69万台类型各异的工业设备，其中包括工程机械、纺织设备、农机、港航设备、注塑设备等，实时采集设备参数，构建一个普适中国制造的技术平台。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"目前美的miot平台已接入约69万台类型各异的工业设备其中包括工程机械纺织设备农机港航设备注塑设备等实时采集设备参数构建一个普适中国制造的技术平台"},{"id":"DA04A0E8-FE50-4FFE-B6C2-FD7D47DF27D5","source":"复习题2","type":"判断题","stem":"SupOS不支持集团型企业的组织架构。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SupOS支持集团型企业组织架构，可建立多级公司，每级公司可独立维护组织架构、用户、角色和功能权限。","stemKey":"supos不支持集团型企业的组织架构"},{"id":"0632B2EB-981D-49BA-A882-46EE38D90CFB","source":"复习题2","type":"判断题","stem":"ThingWorx是一个端到端的技术平台，它使工业互联网应用程序的开发人员可以快速地创建、部署及扩展企业级的工业互联网应用。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"thingworx是一个端到端的技术平台它使工业互联网应用程序的开发人员可以快速地创建部署及扩展企业级的工业互联网应用"},{"id":"E06BB047-E2DD-4323-8C79-CBE6EAA47D52","source":"复习题2","type":"判断题","stem":"SupOS支持多个工厂模型的定义，每个工厂模型支持分级和多节点关联，因此SupOS支持不同业务模型的特定工厂模型组建，从而满足不同业务场景的应用需要。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"supos支持多个工厂模型的定义每个工厂模型支持分级和多节点关联因此supos支持不同业务模型的特定工厂模型组建从而满足不同业务场景的应用需要"},{"id":"13AB57A4-10AA-4C78-A564-E1A6B7B0A628","source":"复习题2","type":"判断题","stem":"通过SupOS工业操作系统，可把工业企业中的设备、生产线、车间、检测与控制设备、智能产品、服务，甚至生产链上下游紧密地连接融合起来。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"通过supos工业操作系统可把工业企业中的设备生产线车间检测与控制设备智能产品服务甚至生产链上下游紧密地连接融合起来"},{"id":"67577CFC-4AC9-4730-A65C-D2484260C4DE","source":"复习题2","type":"判断题","stem":"SupOS工业数据湖不支持分布式集群部署。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SupOS工业数据湖支持分布式集群部署，可对多元数据清洗、重组和标准化处理。","stemKey":"supos工业数据湖不支持分布式集群部署"},{"id":"6277BBB2-182D-4203-96F6-ECA5C037E273","source":"复习题2","type":"判断题","stem":"用户需在操作系统环境下使用Chrome V84及以上版本浏览器访问SupOS。实际配置要求取决于企业规模、支持的位号、客户端使用数量等。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"用户需在操作系统环境下使用chromev84及以上版本浏览器访问supos实际配置要求取决于企业规模支持的位号客户端使用数量等"},{"id":"F7101671-B40D-4975-8A39-F49D27DCEC33","source":"复习题2","type":"判断题","stem":"2013年，瑞士的ABB公司率先推出了一种名为Predix公有云平台，随后其他公司也纷纷加入。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"2013年瑞士的abb公司率先推出了一种名为predix公有云平台随后其他公司也纷纷加入"},{"id":"9445B4CC-684A-41BB-A1D0-B4DDA897FE93","source":"复习题2","type":"判断题","stem":"传统工业软件(例如CAD、CAE、CAM、PLM、ERP、MES等)通常采用本地化安装部署","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"传统工业软件例如cadcaecamplmerpmes等通常采用本地化安装部署"},{"id":"FA2EA158-3DC2-417A-9681-83BF96BA21ED","source":"复习题2","type":"判断题","stem":"MBSE强调以系统模型为中心，MBSE并不是要抛弃各专业学科原来所使用的模型，而是要用统一的系统建模语言来沟通各专业学科、专业工程。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"mbse强调以系统模型为中心mbse并不是要抛弃各专业学科原来所使用的模型而是要用统一的系统建模语言来沟通各专业学科专业工程"},{"id":"49F45A00-C3BD-4A9A-8B08-FE9B3E83794E","source":"复习题2","type":"判断题","stem":"生产制造类工业软件以MCGS为核心，覆盖了生产现场数据采集、监控等应用，包括APS、DCS、FCS、SCADA等。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"生产制造类工业软件以mcgs为核心覆盖了生产现场数据采集监控等应用包括apsdcsfcsscada等"},{"id":"5CB74B58-5273-401D-A240-A981B0739460","source":"复习题2","type":"判断题","stem":"工业软件是基于核心基础科学研究成果与IT技术发展成果，经过工程技术与工程应用知识不断转化并实践验证后形成的应用软件。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"工业软件是基于核心基础科学研究成果与it技术发展成果经过工程技术与工程应用知识不断转化并实践验证后形成的应用软件"},{"id":"B0B67E1B-8DAF-4381-9324-D7AE6FEE74A0","source":"复习题2","type":"判断题","stem":"PCB基于大规模可编程器件，以计算机为工具，根据硬件描述语言完成表达，实现对逻辑的编译简化、分割、布局、优化等目标。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"pcb基于大规模可编程器件以计算机为工具根据硬件描述语言完成表达实现对逻辑的编译简化分割布局优化等目标"},{"id":"ECC40DC5-9011-48E2-9082-6ED5E1024DEC","source":"复习题2","type":"判断题","stem":"工业机器人等同于PLC","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"工业机器人等同于plc"},{"id":"451414FC-7DC3-4503-A258-37CA982B514A","source":"复习题2","type":"判断题","stem":"PLC即可编程逻辑控制器，是一种为工业环境和办公室环境都可以应用而设计的数字运算操作的电子控制装置。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"plc即可编程逻辑控制器是一种为工业环境和办公室环境都可以应用而设计的数字运算操作的电子控制装置"},{"id":"395E1D15-D82F-447C-904B-ECE1A0136870","source":"复习题2","type":"判断题","stem":"变频器是驱动层的产品","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"变频器是驱动层的产品"},{"id":"4EFBC3B1-F442-4BA4-AE44-29F33C211508","source":"复习题2","type":"判断题","stem":"数字孪生技术将不同数据源进行实时同步。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"数字孪生技术将不同数据源进行实时同步"},{"id":"6189BC1F-930B-4BA1-A920-42F8B86ABE2D","source":"复习题2","type":"判断题","stem":"边缘计算主要体现在网络、计算、存储、安全几个方面的优化处理","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"边缘计算主要体现在网络计算存储安全几个方面的优化处理"},{"id":"1EBD9A0C-57DB-4E36-8EDB-299E902CEE27","source":"复习题2","type":"判断题","stem":"人工智能技术支撑构建了工业互联网的物理系统。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"制造技术（而非人工智能技术）支撑构建了工业互联网的物理系统。","stemKey":"人工智能技术支撑构建了工业互联网的物理系统"},{"id":"A664CCF0-A82C-4076-91F4-767E8D9BEFD6","source":"复习题2","type":"判断题","stem":"红外通信技术的应用更适合那些成本低、需要跨平台、能够做到点对点传输的系统。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"红外通信技术的应用更适合那些成本低需要跨平台能够做到点对点传输的系统"},{"id":"84040DEB-E10C-420E-B0A6-9B488EDA344A","source":"复习题2","type":"判断题","stem":"RFID是一种简单的无线系统，只有两个基本器件，该系统用于控制、检测和跟踪物体。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"","stemKey":"rfid是一种简单的无线系统只有两个基本器件该系统用于控制检测和跟踪物体"},{"id":"67049A3B-A442-4AC6-BCA7-838F61FE65FA","source":"复习题2","type":"判断题","stem":"计算机技术的诞生比光学符号识别OCR更早","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"","stemKey":"计算机技术的诞生比光学符号识别ocr更早"},{"id":"1CA172DF-E8E6-467E-9E59-03613D4BC14C","source":"复习题2","type":"判断题","stem":"“工业互联网”这一概念最早由西门子公司于2012年提出。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业互联网概念最早由美国通用电气（GE）于2012年提出。","stemKey":"工业互联网这一概念最早由西门子公司于2012年提出"},{"id":"3C069CCA-FA2E-4C33-A701-C89F52E94078","source":"复习题2","type":"判断题","stem":"工业3.0的起点是1969年第一台Modicon084可编程逻辑控制器的使用。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业互联网工作组将1969年第一台Modicon084可编程逻辑控制器的使用视为工业3.0的起点。","stemKey":"工业30的起点是1969年第一台modicon084可编程逻辑控制器的使用"},{"id":"A9EF4E39-0C5E-4CE9-92D5-FD4FFB95E7CE","source":"复习题2","type":"判断题","stem":"工业互联网的转型包括从大规模生产向个性化定制、从生产型制造向服务型制造、从要素驱动向创新驱动转型。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这三点正是工业互联网“转型”特征的具体内容。","stemKey":"工业互联网的转型包括从大规模生产向个性化定制从生产型制造向服务型制造从要素驱动向创新驱动转型"},{"id":"F3E8AEBE-77E9-4752-8DCE-2D9E86193254","source":"复习题2","type":"判断题","stem":"数据是区别于传统工业生产体系的本质特征。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"数据是区分传统工业生产系统的基本特征，是工业互联网和制造业革命的基石。","stemKey":"数据是区别于传统工业生产体系的本质特征"},{"id":"E0E8F0A9-A75F-42A7-80CB-49BA1479560A","source":"复习题2","type":"判断题","stem":"工业4.0是以自动化为主导的第四次工业革命。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业4.0是以智能制造（智能化）为主导的第四次工业革命。","stemKey":"工业40是以自动化为主导的第四次工业革命"},{"id":"A9E55E11-0033-4EC6-9012-02EA467EB005","source":"复习题2","type":"判断题","stem":"实现智能制造的核心是工业互联网。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业互联网是实现智能制造的核心，是网络化的信息系统，连接设备、人、信息和控制系统。","stemKey":"实现智能制造的核心是工业互联网"},{"id":"0C001BF0-DD3F-4A06-B9A1-1C4FD3F3AA7C","source":"复习题2","type":"判断题","stem":"西门子、博世和蒂森克虏伯的专家在交流时都提到，工业互联网的核心是连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"来自西门子、博世和蒂森克虏伯的专家在沟通中表示，工业互联网的核心是连接设备、生产线、工厂、供应商、产品和客户。","stemKey":"西门子博世和蒂森克虏伯的专家在交流时都提到工业互联网的核心是连接"},{"id":"5E849960-855D-4E7E-B313-85D5634BA25D","source":"复习题2","type":"判断题","stem":"工业互联网的集成只包括纵向集成和横向集成两种类型。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业互联网的集成包括纵向集成、横向集成和端到端集成三种。","stemKey":"工业互联网的集成只包括纵向集成和横向集成两种类型"},{"id":"B1B87972-8E8C-4EFF-85A2-F4872F99C1D5","source":"复习题2","type":"判断题","stem":"工业互联网的创新只包括技术创新和产品创新。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业互联网的创新包括技术创新、产品创新、模式创新、业态创新和组织创新。","stemKey":"工业互联网的创新只包括技术创新和产品创新"},{"id":"A1202A57-0793-4B78-9A50-A4C3BF20C6B2","source":"复习题2","type":"判断题","stem":"中国两化融合只分为起步阶段、单项应用阶段和综合集成阶段三个阶段。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"中国两化融合分为起步、单项应用、综合集成、协同创新四个阶段。","stemKey":"中国两化融合只分为起步阶段单项应用阶段和综合集成阶段三个阶段"},{"id":"8417DF92-89AC-4114-8E3F-4EDA6A930564","source":"复习题2","type":"判断题","stem":"端到端集成是围绕产品全生命周期，整合价值链上不同公司的资源。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"端到端集成整合供应商、制造商、分销商和客户的信息流、物流和资金流，围绕产品全生命周期提供管理与服务。","stemKey":"端到端集成是围绕产品全生命周期整合价值链上不同公司的资源"},{"id":"FEE42FEA-510C-4869-B4E1-D84019C31CB2","source":"复习题2","type":"判断题","stem":"网络系统的互操作性涉及技术级、语法级和语义级三个层次。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"网络互操作性包括技术互操作性、语法互操作性和语义互操作性三个层次，技术级属传输层及以下，语法级与语义级属应用层。","stemKey":"网络系统的互操作性涉及技术级语法级和语义级三个层次"},{"id":"4A982863-0D59-409D-9A1B-99D659EE8F22","source":"复习题2","type":"判断题","stem":"2019年8月，AII发布了《工业互联网体系架构（版本2.0）》。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"2019年8月AII发布《工业互联网体系架构（版本2.0）》，形成了多层面推进工业互联网建设和应用的综合系统框架。","stemKey":"2019年8月aii发布了工业互联网体系架构版本20"},{"id":"E59B7D65-E358-48F6-9C63-3E1DE7BBF057","source":"复习题2","type":"判断题","stem":"IIC发布的参考架构其功能架构包括业务、运营、信息、应用和控制五个功能领域。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"IIC《参考架构V1.0版》的功能架构包括业务、运营、信息、应用和控制五个功能领域。","stemKey":"iic发布的参考架构其功能架构包括业务运营信息应用和控制五个功能领域"},{"id":"22CFBFAF-0BEA-4BC0-ACB8-1A534191B132","source":"复习题2","type":"判断题","stem":"中国工业互联网产业联盟（AII）于2015年2月1日成立。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"AII是在工业和信息化部支持下，由中国信息通信研究院联合制造业、电信业、互联网企业于2016年2月1日成立的。","stemKey":"中国工业互联网产业联盟aii于2015年2月1日成立"},{"id":"A9B60E7B-FEEF-4248-8448-109B04363056","source":"复习题2","type":"判断题","stem":"SD-WAN是通过将SDN技术应用于局域网场景形成的服务。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SD-WAN是将SDN技术应用于广域网场景形成的服务。","stemKey":"sdwan是通过将sdn技术应用于局域网场景形成的服务"},{"id":"30109C71-4F92-433E-9EDE-0D835DBF77AB","source":"复习题2","type":"判断题","stem":"GE白皮书指出，如果工业互联网应用到航空、铁路、电力等行业，1%的效率提升即可产生显著经济效益。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"白皮书以“1%的能量”说明工业互联网在某些特定领域应用效果显著，1%的效率提升会带来巨大经济效益。","stemKey":"ge白皮书指出如果工业互联网应用到航空铁路电力等行业1%的效率提升即可产生显著经济效益"},{"id":"AA95EF7D-1348-4E73-B921-2BCF3E93D7A8","source":"复习题2","type":"判断题","stem":"德国“工业4.0平台”由德国经济与能源部和德国教育与研究部共同管理。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"“工业4.0平台”在发展路线图公布后进一步发展，目前由德国经济与能源部和德国教育与研究部共同管理。","stemKey":"德国工业40平台由德国经济与能源部和德国教育与研究部共同管理"},{"id":"18B48F24-5298-4BD4-9536-3C9233BA8BE7","source":"复习题2","type":"判断题","stem":"工业现场总线具有实时性、安全性和可靠性高等优点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"与民用以太网相比，工业现场总线可根据工业应用的特殊需要采用相应的底层通信技术，具有实时性、安全性和可靠性高等优点。","stemKey":"工业现场总线具有实时性安全性和可靠性高等优点"},{"id":"2675EAFE-7E21-4654-88A7-78CC86F2CCFB","source":"复习题2","type":"判断题","stem":"美国工业互联网联盟（IIC）成立于2014年3月。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"GE与AT&T、思科、IBM、英特尔于2014年3月成立工业互联网联盟（IIC）。","stemKey":"美国工业互联网联盟iic成立于2014年3月"},{"id":"703082E9-805A-4D0D-800E-569AF174D9B8","source":"复习题2","type":"判断题","stem":"NB-IoT具有高速率、低时延、大带宽的特点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"NB-IoT是窄带物联网，具有低功耗、宽覆盖、低成本、大连接的特点。","stemKey":"nbiot具有高速率低时延大带宽的特点"},{"id":"A8684710-5662-495B-AE73-F25D6B9533AE","source":"复习题2","type":"判断题","stem":"时间敏感网络（TSN）与现有的标准以太网不兼容。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"TSN基于标准以太网并与现有标准以太网兼容，可支持时间敏感数据流、视频语音流和公共尽力而为流协同传输。","stemKey":"时间敏感网络tsn与现有的标准以太网不兼容"},{"id":"D6880B96-6970-4C54-BFA4-8961997E1C12","source":"复习题2","type":"判断题","stem":"工业互联网产业模式本质是机器、数据和人的集成所呈现的外部动态特征。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业互联网产业模式的本质是机器、数据和人的集成，以促进制造范式转变，重塑生产力和生产关系。","stemKey":"工业互联网产业模式本质是机器数据和人的集成所呈现的外部动态特征"},{"id":"52639EA5-5D9E-48C8-99A2-1C774B6A6C31","source":"复习题2","type":"判断题","stem":"CPS通过计算、通信、控制、远程协调和自治五个功能实现虚拟网络世界与真实物理世界的连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"信息物理系统（CPS）通过提供计算、通信、控制、远程协调和自治五大功能，实现虚拟与现实的连接。","stemKey":"cps通过计算通信控制远程协调和自治五个功能实现虚拟网络世界与真实物理世界的连接"},{"id":"D1662DB3-0C52-4153-8E4A-319EB24384C0","source":"复习题2","type":"判断题","stem":"工业互联网的最终目标是为技术而技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业互联网不是为技术而技术，其本质是提高企业、行业乃至整个国家的竞争力。","stemKey":"工业互联网的最终目标是为技术而技术"},{"id":"DD8EE0BE-BFE3-4E63-A667-4B89D257BC83","source":"复习题2","type":"判断题","stem":"与MPLS VPN相比，OTN可以实现端到端的物理专用网络，具有更高的带宽承载能力和安全可靠性。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"OTN可实现端到端物理专用网络，带宽承载能力和安全可靠性更高，适合大粒度带宽业务。","stemKey":"与mplsvpn相比otn可以实现端到端的物理专用网络具有更高的带宽承载能力和安全可靠性"},{"id":"FB4B450F-54ED-44AE-BF3C-235BC933F384","source":"复习题2","type":"判断题","stem":"MPLS VPN具有控制服务质量（QoS）的能力，可实现业务级别和服务质量保证的区分。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"MPLS VPN在工业上具有简化ATM与IP集成、可控制QoS、基于标签转发提高效率、加密传输等优势。","stemKey":"mplsvpn具有控制服务质量qos的能力可实现业务级别和服务质量保证的区分"},{"id":"A0455FE1-643C-42B4-9B00-AE9285E70E68","source":"复习题2","type":"判断题","stem":"“工业4.0”是德国在2013年汉诺威工业博览会上提出的概念。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"“工业4.0”是德国联邦教研部与联邦经济技术部在2013年汉诺威工业博览会上提出的概念。","stemKey":"工业40是德国在2013年汉诺威工业博览会上提出的概念"},{"id":"280A925D-EF2D-4144-AF6D-4D8266D07A33","source":"复习题2","type":"判断题","stem":"私有LTE/5G网络无法针对不同工业应用定制网络优先级。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"私有LTE/5G可根据应用交付的优先级定制网络，通过QoS将安全数据赋予最高优先级。","stemKey":"私有lte/5g网络无法针对不同工业应用定制网络优先级"},{"id":"02FCFC0D-EF00-4108-8992-1A75B845E76A","source":"复习题2","type":"判断题","stem":"瓦特于1869年将改良型蒸汽机投入使用，使人类进入“蒸汽时代”。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"瓦特于1785年将改良型蒸汽机投入使用，使人类进入“蒸汽时代”。","stemKey":"瓦特于1869年将改良型蒸汽机投入使用使人类进入蒸汽时代"},{"id":"5E0789A9-F07A-40EF-9900-7FDFB99581AD","source":"复习题2","type":"判断题","stem":"工业以太网已经完全实现了标准的统一。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"由于工业应用多样性和不同制造商利益，工业以太网尚未完成标准统一，存在多种不同技术。","stemKey":"工业以太网已经完全实现了标准的统一"},{"id":"886B79F1-DCF5-4792-AF0A-A4240E1BB439","source":"复习题2","type":"判断题","stem":"SDN架构分为应用层、控制层和基础设施层，北向API负责应用层与控制器层之间的通信。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"SDN三层架构中，北向API负责应用层和控制器层通信，南向API负责控制层和基础设施层通信。","stemKey":"sdn架构分为应用层控制层和基础设施层北向api负责应用层与控制器层之间的通信"},{"id":"BDCF5843-5777-41EA-BD0B-34AF511D389C","source":"复习题2","type":"判断题","stem":"网络互联是指通过有线、无线方式，将工业互联网相关的人、机、物以及企业上下游、智能产品、用户等全要素连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"网络互联以有线和无线方式连接人、机器、物、上下游企业、智能产品和用户等要素，实现端到端数据传输。","stemKey":"网络互联是指通过有线无线方式将工业互联网相关的人机物以及企业上下游智能产品用户等全要素连接"},{"id":"BE60302C-3F5F-4D7D-B07F-CE2DF78EB4FE","source":"复习题2","type":"判断题","stem":"工业互联网的横向集成是指企业内部各环节信息的无缝协调。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"横向集成是企业之间的集成；企业内部各环节信息的整合属于纵向集成。","stemKey":"工业互联网的横向集成是指企业内部各环节信息的无缝协调"},{"id":"9818B1A7-6860-4D88-821E-F6F85628B9F9","source":"复习题2","type":"判断题","stem":"确定性网络（DetNet）致力于将TSN的第二层技术扩展到第三层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"DetNet把TSN的数据和控制平面扩展到网络层，使TSN范围扩展到局域网之外，实现IP网络从“尽力而为”到“准时、准确和可靠”。","stemKey":"确定性网络detnet致力于将tsn的第二层技术扩展到第三层"},{"id":"3EDD7FD9-6263-4AF0-A442-5DA3D1D8B7F2","source":"复习题2","type":"判断题","stem":"第二次工业革命期间，中国发生了洋务运动、维新变法和辛亥革命等探索。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"第二次工业革命对中国的影响包括发生第二次鸦片战争、中法战争、甲午战争、八国联军等，同时中国人开始了洋务运动、维新变法、辛亥革命等探索。","stemKey":"第二次工业革命期间中国发生了洋务运动维新变法和辛亥革命等探索"},{"id":"CF734270-458F-4E35-A3DA-A5EABAC44971","source":"复习题2","type":"判断题","stem":"MQTT是建立在UDP之上的轻量级通信协议。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"MQTT建立在TCP/IP协议之上，为连接远程设备提供实时可靠的消息服务。","stemKey":"mqtt是建立在udp之上的轻量级通信协议"},{"id":"00C1ABF9-608D-4F66-96CA-4B9C53B5A6C7","source":"复习题2","type":"判断题","stem":"《中国制造2025》是我国实现制造强国战略第二个十年的行动纲领。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"《中国制造2025》是我国实现制造强国战略首个十年的行动纲领。","stemKey":"中国制造2025是我国实现制造强国战略第二个十年的行动纲领"},{"id":"0DC476EB-DF47-4F50-9384-0E766C198FAC","source":"复习题2","type":"判断题","stem":"数字孪生技术能够将不同数据源进行实时同步。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"数字孪生以物理模型为研究对象，利用传感器实时采集数据，并将部分数据反馈给物理模型，实现虚实实时同步。","stemKey":"数字孪生技术能够将不同数据源进行实时同步"},{"id":"C2F2B552-133F-4906-80E4-FAC2BDF96423","source":"复习题2","type":"判断题","stem":"工业互联网平台参考架构由感知层、网络层和应用层构成。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业互联网平台参考架构由边缘层（数据采集层）、平台层（工业PaaS）和应用层（工业App）构成。","stemKey":"工业互联网平台参考架构由感知层网络层和应用层构成"},{"id":"A73A0D28-17C8-4F28-8AC6-378B84012972","source":"复习题2","type":"判断题","stem":"工业微服务技术是工业互联网平台的核心技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业微服务技术面向特定工业场景的企业用户提供服务应用，是工业互联网平台的核心技术。","stemKey":"工业微服务技术是工业互联网平台的核心技术"},{"id":"63E295FF-6AD3-456F-95B7-E27C634287C1","source":"复习题2","type":"判断题","stem":"EPC大多编码在RFID标签上，采用96位二进制编码结构。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"EPC是与RFID标签相关联的96位二进制编码结构，用于检查和跟踪库存、资产和人员等物品身份。","stemKey":"epc大多编码在rfid标签上采用96位二进制编码结构"},{"id":"EA3FEB2D-9C84-45D0-8179-70B2CF00D319","source":"复习题2","type":"判断题","stem":"协同化制造的主要应用模式包括协同办公、协同营销和协同财务。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"协同化制造的主要应用模式为协同设计、云制造和供应链协同。","stemKey":"协同化制造的主要应用模式包括协同办公协同营销和协同财务"},{"id":"7C9C83C8-F677-41AE-AC90-060E3386B263","source":"复习题2","type":"判断题","stem":"传统的被动防御技术能够有效识别和防御未知威胁。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"被动防御基于已知威胁或病毒特征库，只能检测已知威胁，对未知威胁无能为力。","stemKey":"传统的被动防御技术能够有效识别和防御未知威胁"},{"id":"DD9FE55B-1FC0-4323-8407-002CB239905A","source":"复习题2","type":"判断题","stem":"PLC是为办公环境应用而设计的数字运算操作电子控制装置。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"PLC是专门为在工业环境下应用而设计的数字运算操作电子控制装置。","stemKey":"plc是为办公环境应用而设计的数字运算操作电子控制装置"},{"id":"6E3A690D-6195-4922-BC54-9181E7D431FF","source":"复习题2","type":"判断题","stem":"RFID是一种简单的无线系统，只有阅读器和电子标签两个基本器件。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"最基本的RFID系统由电子标签和阅读器两部分组成，另可配置天线和上位机。","stemKey":"rfid是一种简单的无线系统只有阅读器和电子标签两个基本器件"},{"id":"F9C852A4-D533-4233-B6A3-44B306D106A6","source":"复习题2","type":"判断题","stem":"边缘层是工业互联网平台数据的来源。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"边缘层通过传感器、物联网和工业控制系统接入各类工业设备、系统和产品，是平台数据的来源。","stemKey":"边缘层是工业互联网平台数据的来源"},{"id":"B37E154A-241C-48C5-BCCD-A9A2FE66059F","source":"复习题2","type":"判断题","stem":"工业机器人就是可编程逻辑控制器（PLC）的一种。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业机器人与PLC是不同产品，PLC属于控制层产品，工业机器人属于执行机构，其核心零部件为减速器、伺服电机和控制器。","stemKey":"工业机器人就是可编程逻辑控制器plc的一种"},{"id":"C03B2EEE-FD4C-4A4E-992D-3B72BF0A3864","source":"复习题2","type":"判断题","stem":"OPC UA只支持传统的客户端/服务器通信模式。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"OPC UA在客户端/服务器模式之外提出了发布/订阅模式，支持一对多和多对多通信。","stemKey":"opcua只支持传统的客户端/服务器通信模式"},{"id":"FE20CE83-64D2-4B94-8AFF-AA68B9273A4E","source":"复习题2","type":"判断题","stem":"变频器、伺服驱动器属于自动化产品中的驱动层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"自动化产品分控制层、驱动层和执行层，变频器、伺服驱动器属于驱动层。","stemKey":"变频器伺服驱动器属于自动化产品中的驱动层"},{"id":"A351BE2D-C087-41FA-8033-9A9B06E10D3A","source":"复习题2","type":"判断题","stem":"OSI安全体系结构定义了五种安全服务和八种安全机制。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"五种安全服务为认证、访问控制、数据完整性、数据保密和不可抵赖；八种机制包括加密、数字签名、访问控制、数据完整性、身份验证和交换、流量填充、路由控制和公证机制。","stemKey":"osi安全体系结构定义了五种安全服务和八种安全机制"},{"id":"3A5DED8E-B83D-4A0F-BF80-1E7BE632FC89","source":"复习题2","type":"判断题","stem":"计算机技术的诞生比光学符号识别（OCR）技术更早。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"OCR技术于1929年由奥地利于Tausheck（Gustav Tauschek）提出并获得专利，其提出早于电子计算机（1946年）的诞生。","stemKey":"计算机技术的诞生比光学符号识别ocr技术更早"},{"id":"09240B43-5B90-49BB-8152-C1BE4F1DBC3F","source":"复习题2","type":"判断题","stem":"人工智能技术支撑构建了工业互联网的物理系统。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"制造技术（而非人工智能技术）支撑构建了工业互联网的物理系统。","stemKey":"人工智能技术支撑构建了工业互联网的物理系统"},{"id":"8CBF1AD7-D10C-4E09-8D5B-26194D7A7ED9","source":"复习题2","type":"判断题","stem":"边缘计算是云计算的补充和延伸，主要体现在网络、计算、存储和安全几个方面的优化处理。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"边缘计算相对云计算提出了新的要求，是云计算的补充和延伸。","stemKey":"边缘计算是云计算的补充和延伸主要体现在网络计算存储和安全几个方面的优化处理"},{"id":"C813F2C0-E721-47AA-97BB-5DF59ACF88F1","source":"复习题2","type":"判断题","stem":"“工业互联网+服务业”可以孵化众包、制造能力交易、产融融合等新业态。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业互联网与服务业融合，推动众包、制造能力交易、产融融合、智能物流、产教融合等新业态出现。","stemKey":"工业互联网+服务业可以孵化众包制造能力交易产融融合等新业态"},{"id":"E2082733-7A3D-4BAD-993B-ECA242D76E37","source":"复习题2","type":"判断题","stem":"我国工业互联网安全框架的防护对象包括感知与执行、边缘与控制、网络与标识、平台与应用、数据与隐私五类。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"我国安全框架从保护对象维度划分出这五类对象，并针对不同对象部署防护措施。","stemKey":"我国工业互联网安全框架的防护对象包括感知与执行边缘与控制网络与标识平台与应用数据与隐私五类"},{"id":"76398FD0-38E0-4255-8EEB-87D87C052610","source":"复习题2","type":"判断题","stem":"FCS主要有数字控制、机器人控制、物料流控制、批量过程控制、连续过程控制五种类型。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"FCS的主要类型包括数字控制、机器人控制、物料流控制、批量过程控制和连续过程控制。","stemKey":"fcs主要有数字控制机器人控制物料流控制批量过程控制连续过程控制五种类型"},{"id":"4DFF8169-B9D9-4ECB-91F1-E32C64DF13A3","source":"复习题2","type":"判断题","stem":"OID采用分层树形结构对对象命名，一旦命名该名称终生有效。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"OID由ISO/IEC和ITU-T联合提出，采用层次树结构全局命名对象，无歧义且唯一，命名后终身有效。","stemKey":"oid采用分层树形结构对对象命名一旦命名该名称终生有效"},{"id":"503A2293-3495-4A5B-B8C2-0754E064D587","source":"复习题2","type":"判断题","stem":"Ecode编码结构由版本、编码体系标识和主数据代码组成。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"Ecode编码结构由版本（V）、编码体系标识（NSI）和主数据代码（MD）组成。","stemKey":"ecode编码结构由版本编码体系标识和主数据代码组成"},{"id":"2F4F451A-E84F-4E65-8560-99426E1009CC","source":"复习题2","type":"判断题","stem":"Handle编码由机构命名和本地命名两部分组成，中间用斜线“/”分隔。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"Handle系统编码由斜线“/”分开的两部分组成：Handle Naming Authority和Handle Local Name。","stemKey":"handle编码由机构命名和本地命名两部分组成中间用斜线/分隔"},{"id":"0C741E81-834B-4946-AC53-FFD6FE57246D","source":"复习题2","type":"判断题","stem":"德国RAMI 4.0从CPS功能、全生命周期价值链和全层级工业系统三个角度构建参考架构。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"RAMI 4.0从CPS功能视角、全生命周期价值链视角和全层级工业系统视角三个角度构建工业4.0参考架构。","stemKey":"德国rami40从cps功能全生命周期价值链和全层级工业系统三个角度构建参考架构"},{"id":"5180CFDB-65D4-4288-A733-D35B7EFE774D","source":"复习题2","type":"判断题","stem":"YANG是专为工业自动化设计的现场总线通信协议。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"YANG是一种数据建模语言，用于定义NETCONF等网络管理协议传输的数据，并非现场总线通信协议。","stemKey":"yang是专为工业自动化设计的现场总线通信协议"},{"id":"2D73881A-40B2-4BDE-9B8A-616E657C6773","source":"复习题2","type":"判断题","stem":"P2DR模型以安全策略为核心，将保护、检测和响应结合成完整、动态的安全循环。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"P2DR模型基于时间安全理论，强调以安全策略为核心的动态安全循环。","stemKey":"p2dr模型以安全策略为核心将保护检测和响应结合成完整动态的安全循环"},{"id":"84AC074F-19A6-4C09-AF87-477C38C09435","source":"复习题2","type":"判断题","stem":"工业互联网标准体系2.0相比1.0新增了边缘计算、工业App和垂直行业应用等系列标准。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"《工业互联网标准体系（版本2.0）》主要新增边缘计算、工业App、垂直行业应用等系列标准。","stemKey":"工业互联网标准体系20相比10新增了边缘计算工业app和垂直行业应用等系列标准"},{"id":"BEF51CCF-8ECE-44F9-93DF-C96BEE910565","source":"复习题2","type":"判断题","stem":"天地一体化信息网络的拓扑结构是固定不变的。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"天地一体化信息网络的节点具有动态性，网络拓扑结构会随卫星和终端运动而动态变化。","stemKey":"天地一体化信息网络的拓扑结构是固定不变的"},{"id":"22E3E91C-7759-4F8E-BFD7-BFAAEC60C067","source":"复习题2","type":"判断题","stem":"TOA定位原理简单、精度较高，但受测量误差和多径效应影响，且对时间同步要求高。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"TOA根据信号传播时间计算距离，要求基站与移动台精确同步，多径效应会带来误差。","stemKey":"toa定位原理简单精度较高但受测量误差和多径效应影响且对时间同步要求高"},{"id":"9157B754-E341-438D-AA56-E27BB05DA79D","source":"复习题2","type":"判断题","stem":"有源RFID标签进入磁场后，凭借感应电流所获得的能量发送存储在芯片中的数据。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"该描述属于无源标签（被动标签）；有源标签主动发送某一频率的信号。","stemKey":"有源rfid标签进入磁场后凭借感应电流所获得的能量发送存储在芯片中的数据"},{"id":"7492E192-BFC7-45B7-B351-71D64429C2F3","source":"复习题2","type":"判断题","stem":"红外通信技术更适合用于低成本、跨平台、点对点高速数据传输的系统。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"红外通信更适合低成本、跨平台、点对点高速数据传输的系统，其保密性和抗干扰性较好。","stemKey":"红外通信技术更适合用于低成本跨平台点对点高速数据传输的系统"},{"id":"B2572879-D821-41BD-A720-F1EB3DD7C351","source":"复习题2","type":"判断题","stem":"激光雷达被《工业互联网导论》列为五大主流物体识别技术之一。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"书中列举的物体识别技术包括条形码技术、IC卡技术、RFID技术、光学符号识别（OCR）技术和语音识别技术。","stemKey":"激光雷达被工业互联网导论列为五大主流物体识别技术之一"},{"id":"C409A6BE-3FEF-4BF6-A92E-59ED789743E1","source":"复习题2","type":"判断题","stem":"DES属于非对称加密算法。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"DES属于对称加密算法，RSA属于非对称加密算法。","stemKey":"des属于非对称加密算法"},{"id":"FB8AF48D-134E-4A3C-8D9A-B624E7A7D15C","source":"复习题2","type":"判断题","stem":"RSS又称离散发布技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"RSS又称聚合内容技术，是一种用于网上新闻频道、Blog和企业信息聚合的技术。","stemKey":"rss又称离散发布技术"},{"id":"472C600F-FE1C-4113-83E1-768E403D4743","source":"复习题2","type":"判断题","stem":"5G的峰值速率是4G的10倍。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"5G峰值速率为20Gbit/s，是4G的20倍。","stemKey":"5g的峰值速率是4g的10倍"},{"id":"4B601821-FB43-4223-A257-8AC2981636A9","source":"复习题2","type":"判断题","stem":"区块链是工业4.0的一项基本技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"区块链是工业4.0的一项基本技术，在隐私保护、数据共享、可信协同等方面具有价值。","stemKey":"区块链是工业40的一项基本技术"},{"id":"503AA786-379A-43AF-8ABE-B4D5AF8A090F","source":"复习题2","type":"判断题","stem":"条形码技术可以在制造业中为每件产品提供唯一编码，实现产品追溯。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"条形码技术可使每件产品都有唯一编码，用于产品入库、出库、盘点、追踪等，实现产品追溯。","stemKey":"条形码技术可以在制造业中为每件产品提供唯一编码实现产品追溯"},{"id":"ADFEFEDA-9BF0-467A-A9AF-E33F43B1CBE9","source":"复习题2","type":"判断题","stem":"计算机辅助设计的英文缩写是CAD。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"CAD即Computer Aided Design，是计算机辅助设计。","stemKey":"计算机辅助设计的英文缩写是cad"},{"id":"EE8F9109-A0C1-4E71-9B66-639B76720046","source":"复习题2","type":"判断题","stem":"无线传感器网络是由大量小型、低成本、低功率的传感器节点组成的多跳无线网络。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"无线传感器网络综合了传感器、嵌入式计算、分布式信息处理和无线通信等技术。","stemKey":"无线传感器网络是由大量小型低成本低功率的传感器节点组成的多跳无线网络"},{"id":"B5714D48-C5E4-4F68-A1E2-47DAD20ECF1D","source":"复习题2","type":"判断题","stem":"移动互联网被普遍认为是继计算机、互联网和移动通信之后引领信息产业革命的新一次浪潮。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"该表述指的是物联网，而非移动互联网。","stemKey":"移动互联网被普遍认为是继计算机互联网和移动通信之后引领信息产业革命的新一次浪潮"},{"id":"6A0F5B3F-899C-42E6-B62D-19481E012674","source":"复习题2","type":"判断题","stem":"移动互联网具有灵活性和移动性、准确性和实时性、定位性和感应性等特点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这些是移动互联网的主要特点。","stemKey":"移动互联网具有灵活性和移动性准确性和实时性定位性和感应性等特点"},{"id":"4E242FBA-1B6A-469D-A69D-A8833096E81C","source":"复习题2","type":"判断题","stem":"物联网只能在局域网范围内实现物品之间的互联。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"物联网基于互联网、传统电信网等信息承载体，可实现广域范围内所有可独立寻址物理对象的互联互通。","stemKey":"物联网只能在局域网范围内实现物品之间的互联"},{"id":"344C47D5-ECE7-4C8C-BCC2-73F96F0474D4","source":"复习题2","type":"判断题","stem":"5G的网络时延可降低至1毫秒左右。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"5G网络时延可降低到1毫秒，可满足实时控制类应用需求。","stemKey":"5g的网络时延可降低至1毫秒左右"},{"id":"735D1C6B-AD87-45A8-BB36-F1B5E611E243","source":"复习题2","type":"判断题","stem":"网络切片技术可以在同一物理网络上划分出多个相互隔离的虚拟专用网络。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"网络切片是5G的关键技术之一，可在一张物理网络上切分出多个逻辑独立的网络。","stemKey":"网络切片技术可以在同一物理网络上划分出多个相互隔离的虚拟专用网络"},{"id":"544ED21E-B548-4FE5-B35A-1A08FB3123D6","source":"复习题2","type":"判断题","stem":"蓝牙的有效传输距离可达1000米。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"蓝牙是一种短距离无线通信技术，视距范围内有效传输距离约为10米。","stemKey":"蓝牙的有效传输距离可达1000米"},{"id":"82C5D8E0-EC79-4354-AE1D-EF2D6209BA56","source":"复习题2","type":"判断题","stem":"工业人工智能具有实时可靠性、与工业机械融合、以工业价值为驱动等特点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业人工智能的特点主要是实时可靠性、与工业机械融合、以工业价值为驱动以及结合前沿实验分析。","stemKey":"工业人工智能具有实时可靠性与工业机械融合以工业价值为驱动等特点"},{"id":"49AD0FC2-262E-47FF-A9EE-F970CE384513","source":"复习题2","type":"判断题","stem":"工业控制系统的数据采集、传输与处理基本遵循“数据采集—数据传输—数据分析与逻辑控制”的应用模式。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业控制系统的数据采集、传输与处理基本遵循这一闭环应用模式。","stemKey":"工业控制系统的数据采集传输与处理基本遵循数据采集数据传输数据分析与逻辑控制的应用模式"},{"id":"220EAEE3-A56C-4988-94DF-329779ED8F4B","source":"复习题2","type":"判断题","stem":"云计算技术采用“无共享”架构，各节点相互独立，系统中不存在资源争夺，可扩展性得到保证。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这是云计算虚拟化技术的主要特点之一。","stemKey":"云计算技术采用无共享架构各节点相互独立系统中不存在资源争夺可扩展性得到保证"},{"id":"56213C22-BDF2-441D-AC67-EBBAAFB7B7B4","source":"复习题2","type":"判断题","stem":"云计算与网格计算、分布式计算和并行计算没有技术继承关系。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"云计算由分布式计算、并行处理和网格计算发展而来，是它们的延伸与发展。","stemKey":"云计算与网格计算分布式计算和并行计算没有技术继承关系"},{"id":"35A17645-23C4-471B-BB08-555D7B42CAF3","source":"复习题2","type":"判断题","stem":"ICC是中国工业互联网产业联盟的英文缩写。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"中国工业互联网产业联盟的英文缩写是AII，ICC不是其缩写。","stemKey":"icc是中国工业互联网产业联盟的英文缩写"},{"id":"6C7BFB30-1423-4C20-8216-76A30BA63240","source":"复习题2","type":"判断题","stem":"数字孪生技术目前已经完全成熟并广泛应用于所有制造环节。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"数字孪生技术目前仍不成熟，亟须攻克多学科建模与仿真、仿真模型与物理实体间双向通信等关键技术。","stemKey":"数字孪生技术目前已经完全成熟并广泛应用于所有制造环节"},{"id":"5D1C82D7-0ED0-46B7-BF30-C7B66AFF05F3","source":"复习题2","type":"判断题","stem":"谷歌的两步验证属于一次性口令认证方式。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"谷歌的两步验证是一次性口令的典型实现，用户除密码外还需输入一次性验证码。","stemKey":"谷歌的两步验证属于一次性口令认证方式"},{"id":"57D21A5A-65AD-485C-A474-AF4C3817EADA","source":"复习题2","type":"判断题","stem":"GPS只能在白天和晴朗天气条件下工作。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"GPS可在海、陆、空进行全方位实时三维导航与定位，具有全球性、全天候、高精度等特点。","stemKey":"gps只能在白天和晴朗天气条件下工作"},{"id":"604F2CD4-A1CB-4D49-A181-27C3D5795226","source":"复习题2","type":"判断题","stem":"P2P技术中每台计算机只扮演客户机角色。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"P2P中每台计算机既是客户机又是服务器。","stemKey":"p2p技术中每台计算机只扮演客户机角色"},{"id":"66EF5368-2C17-448F-A1C3-01D768B1E11E","source":"复习题2","type":"判断题","stem":"美的M.IoT平台已接入约69万台类型各异的工业设备。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"接入约69万台工业设备的是树根互联的根云平台。","stemKey":"美的miot平台已接入约69万台类型各异的工业设备"},{"id":"459109AD-3AC8-4B38-B3C0-DF44BD7084D3","source":"复习题2","type":"判断题","stem":"工业大数据的数据质量不会影响分析结果的可信度。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业大数据体量巨大但价值密度低，数据质量直接影响分析结果的可信度。","stemKey":"工业大数据的数据质量不会影响分析结果的可信度"},{"id":"97420C21-9B7E-4E25-BDE8-87C796B465EE","source":"复习题2","type":"判断题","stem":"2013年瑞士ABB公司率先推出了名为Predix的公有云平台。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"Predix是2013年美国通用电气（GE）推出的公有云平台。","stemKey":"2013年瑞士abb公司率先推出了名为predix的公有云平台"},{"id":"671194B3-3AF4-4F9C-8EEF-FA091669E2B7","source":"复习题2","type":"判断题","stem":"认证系统能够自动提供保密性。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"认证系统只能保证身份的真实性，本身不能提供保密性，保密性需依靠加密等其他机制。","stemKey":"认证系统能够自动提供保密性"},{"id":"557BA27F-FA38-4255-BA4B-1CB4348A2E7C","source":"复习题2","type":"判断题","stem":"工业控制系统漏洞挖掘只能使用静态挖掘技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"漏洞挖掘包括静态挖掘技术和动态挖掘（模糊测试）技术。","stemKey":"工业控制系统漏洞挖掘只能使用静态挖掘技术"},{"id":"88C8616F-8E77-445E-9D9A-57538A335803","source":"复习题2","type":"判断题","stem":"高性能计算机中的MPP指对称多处理机。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"MPP指大规模并行处理机，对称多处理机是SMP。","stemKey":"高性能计算机中的mpp指对称多处理机"},{"id":"E405ECB1-2AE9-4146-A3B0-ADCC47159D70","source":"复习题2","type":"判断题","stem":"工业大数据的价值实现只需要数据量的积累，不需要建模分析。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"工业大数据的价值实现依赖数据采集、治理、建模与分析等完整环节，仅靠数据积累无法产生价值。","stemKey":"工业大数据的价值实现只需要数据量的积累不需要建模分析"},{"id":"05AC3D49-1DFA-487E-879D-841D7E80880F","source":"复习题2","type":"判断题","stem":"ThingWorx是一个端到端的技术平台，可使开发人员快速创建、部署及扩展企业级工业互联网应用。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这是ThingWorx的基本定位。","stemKey":"thingworx是一个端到端的技术平台可使开发人员快速创建部署及扩展企业级工业互联网应用"},{"id":"C9459F38-53E9-4ED5-94DB-4F536912DD87","source":"复习题2","type":"判断题","stem":"认证技术可以确认通信双方身份的真实性，防止身份假冒。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"认证技术用于验证通信实体身份的真实性，是访问控制的前提。","stemKey":"认证技术可以确认通信双方身份的真实性防止身份假冒"},{"id":"44E9BDA4-A3E8-4827-86D9-E34CCF9F2AD7","source":"复习题2","type":"判断题","stem":"工程建模仿真、虚拟样机建模仿真和数字孪生建模仿真是建模仿真在工业领域的三种典型应用形态。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"三种形态对应不同阶段和复杂度的建模需求。","stemKey":"工程建模仿真虚拟样机建模仿真和数字孪生建模仿真是建模仿真在工业领域的三种典型应用形态"},{"id":"F8EFACB1-2009-45A0-8B93-3B888A6B8357","source":"复习题2","type":"判断题","stem":"从架构上看，SAP HANA平台主要包括接入层、数据层和应用层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"接入层通过Replication Server等模块集成数据，数据层以HANA Database为核心，应用层通过SQL等接口访问应用。","stemKey":"从架构上看saphana平台主要包括接入层数据层和应用层"},{"id":"63338171-B617-4777-BB91-E1B4248B6040","source":"复习题2","type":"判断题","stem":"虚拟样机可以在一定程度上替代物理样机，缩短研发周期、降低成本。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"虚拟样机技术以计算机仿真替代部分实物试验，可缩短研发周期并降低研发成本。","stemKey":"虚拟样机可以在一定程度上替代物理样机缩短研发周期降低成本"},{"id":"16239386-F3CE-4848-A713-90DB4FD35733","source":"复习题2","type":"判断题","stem":"通过SupOS工业操作系统，可把设备、生产线、车间、检测与控制设备、智能产品、服务甚至生产链上下游紧密连接融合。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"SupOS可实现跨设备、跨系统、跨厂区、跨地区的互联互通。","stemKey":"通过supos工业操作系统可把设备生产线车间检测与控制设备智能产品服务甚至生产链上下游紧密连接融合"},{"id":"400DBCA2-42E4-4136-B442-B0ECAA7AC54D","source":"复习题2","type":"判断题","stem":"零信任既不是一种技术，也不是一种产品，而是一种安全概念。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"零信任是一种安全概念和战略，其核心思想是不信任任何内部或外部网络。","stemKey":"零信任既不是一种技术也不是一种产品而是一种安全概念"},{"id":"586E1104-FD4A-4998-9E4D-251F5A3132E8","source":"复习题2","type":"判断题","stem":"零信任安全以网络为中心进行访问控制。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"零信任以身份为中心进行访问控制，遵循“从不信任、始终验证”原则。","stemKey":"零信任安全以网络为中心进行访问控制"},{"id":"A955933A-4A16-459E-9FBE-94E77A9395DE","source":"复习题2","type":"判断题","stem":"边缘计算将所有数据全部上传到云端处理后再返回结果。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"边缘计算在靠近数据源头的边缘侧就近处理数据，减少上传时延和带宽压力。","stemKey":"边缘计算将所有数据全部上传到云端处理后再返回结果"},{"id":"2A22E112-3C59-417C-B6CA-1C223C7EEE9F","source":"复习题2","type":"判断题","stem":"工业大数据具有体量大、生成快、类型多、价值密度低的特点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这四点是工业大数据的“4V”特点。","stemKey":"工业大数据具有体量大生成快类型多价值密度低的特点"},{"id":"A30CDB5E-3338-45C5-A3FB-5C852031B4A7","source":"复习题2","type":"判断题","stem":"工业网络技术是一门跨学科技术和集成技术，其发展趋势是继续与边缘计算、区块链和新一代人工智能等融合。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这是工业互联网技术体系不断完善的方向。","stemKey":"工业网络技术是一门跨学科技术和集成技术其发展趋势是继续与边缘计算区块链和新一代人工智能等融合"},{"id":"8FB77D9A-105C-4E30-80FB-02BA15A2BEAD","source":"复习题2","type":"判断题","stem":"数字孪生是CPS在设备设计和工业制造中的一种形式和具体表现。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"数字孪生是CPS在设备设计和工业制造中的具体形式和表现，二者密切相关。","stemKey":"数字孪生是cps在设备设计和工业制造中的一种形式和具体表现"},{"id":"95CAFBEB-0E4B-4175-B1FF-C71010673530","source":"复习题2","type":"判断题","stem":"网闸可以中断网络之间的链路层连接。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"网闸通过隔离交换单元实现内外网在链路层的断开，从而防止直接攻击。","stemKey":"网闸可以中断网络之间的链路层连接"},{"id":"BF976981-2E80-4411-AB8D-04F840391CFE","source":"复习题2","type":"判断题","stem":"GPGPU技术是利用CPU进行串行计算的技术。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"GPGPU即通用图形处理器计算，利用GPU的高并发能力实现大规模通用并行计算。","stemKey":"gpgpu技术是利用cpu进行串行计算的技术"},{"id":"5CEF71B2-AEC5-4827-AB31-BCA1C3E25771","source":"复习题2","type":"判断题","stem":"SupOS工业数据湖不支持分布式集群部署。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SupOS工业数据湖支持分布式集群部署，可对多元数据清洗、重组和标准化处理。","stemKey":"supos工业数据湖不支持分布式集群部署"},{"id":"CD2B7B31-6EFC-4C8C-9F92-317FFE60222B","source":"复习题2","type":"判断题","stem":"工业互联网信息安全包括终端安全、网络安全、平台安全、数据安全和控制安全。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工业互联网信息安全体系覆盖终端、网络、平台、数据和控制等多个方面。","stemKey":"工业互联网信息安全包括终端安全网络安全平台安全数据安全和控制安全"},{"id":"AB1380BC-0B39-4ABF-AACB-4A602D239978","source":"复习题2","type":"判断题","stem":"防火墙可以清除病毒并自动修复系统漏洞。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"防火墙通过控制进出系统的信息流实现访问控制；病毒清除和漏洞修复需依靠防病毒、漏洞管理等其他技术。","stemKey":"防火墙可以清除病毒并自动修复系统漏洞"},{"id":"F36394B7-C390-4B1C-A026-C8CBE34387EE","source":"复习题2","type":"判断题","stem":"工业互联网信息安全中，控制安全主要关注工业控制系统的功能安全和信息安全。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"控制安全需同时保障控制系统的功能安全与信息安全，避免生产中断和安全事故。","stemKey":"工业互联网信息安全中控制安全主要关注工业控制系统的功能安全和信息安全"},{"id":"3D93FC43-6BB2-441A-B64D-C4FAFD46F1AE","source":"复习题2","type":"判断题","stem":"微隔离技术可以将数据中心在逻辑上划分为不同的安全段。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"微隔离是零信任架构的关键技术之一，可实现东西向流量的精细化访问控制。","stemKey":"微隔离技术可以将数据中心在逻辑上划分为不同的安全段"},{"id":"7D269AE7-798B-4EF8-A324-FD1C55D90FF1","source":"复习题2","type":"判断题","stem":"Predix是面向工业互联网的PaaS平台。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"Predix使用分布式计算、大数据分析、资产数据管理和M2M通信等技术，是面向工业互联网的PaaS平台。","stemKey":"predix是面向工业互联网的paas平台"},{"id":"D495794A-DCB7-41B4-9299-DE5E2AB6B721","source":"复习题2","type":"判断题","stem":"应用商店中的应用只能按资费方式分类，无法按类型分类。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"应用商店可从类型（工业APP、智能算法、设备驱动）、资费和来源三个维度分类。","stemKey":"应用商店中的应用只能按资费方式分类无法按类型分类"},{"id":"ACDB4429-5B61-4DA5-A4D4-4E7F5EF33039","source":"复习题2","type":"判断题","stem":"SupOS系统配额中，私有化部署的订阅有效期为永久，蓝卓云ESS为有效期。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"系统配额包括网页用户会话数、采集器数、时序位号处理和订阅有效期。","stemKey":"supos系统配额中私有化部署的订阅有效期为永久蓝卓云ess为有效期"},{"id":"6698958F-316C-48FA-8A49-98BC139C2041","source":"复习题2","type":"判断题","stem":"智慧水务运营云平台通过大数据、云计算、GIS信息技术等改变了传统环保设施运维模式。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"平台实现统一上云、智能分析与故障预警、全流程可视化和提高售后效能。","stemKey":"智慧水务运营云平台通过大数据云计算gis信息技术等改变了传统环保设施运维模式"},{"id":"FCCCC38D-1DAF-4C0B-A949-00E2E2769D65","source":"复习题2","type":"判断题","stem":"INDICS平台的注册企业已达80万家。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"INDICS自2017年6月正式发布后正常运行4年多，平台注册企业达80万家。","stemKey":"indics平台的注册企业已达80万家"},{"id":"45AE4A9D-41C1-48F9-A50D-1FDF7D2A9889","source":"复习题2","type":"判断题","stem":"农业大数据平台既包含涉农企业和政府职能部门现有数据的汇聚，也包含农业物联网实时数据采集节点，这属于数据挖掘分析层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"该描述属于数据采集层，而非数据挖掘分析层。","stemKey":"农业大数据平台既包含涉农企业和政府职能部门现有数据的汇聚也包含农业物联网实时数据采集节点这属于数据挖掘分析层"},{"id":"89AF20B5-6382-43B3-BFC2-90B43DA8588A","source":"复习题2","type":"判断题","stem":"单个supCollector采集器最多可接入5000个测点。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"单个supCollector采集器可接入5万个测点并上送到SupOS。","stemKey":"单个supcollector采集器最多可接入5000个测点"},{"id":"6EBFC659-DF7C-4A0B-8CAD-72913DA95641","source":"复习题2","type":"判断题","stem":"海尔COSMOPlat已部署125个工业App，其中生产类63个。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"COSMOPlat共部署工业App 125个，其中设计类4个、仿真类3个、生产类63个、管理类33个、服务类17个、其他类5个。","stemKey":"海尔cosmoplat已部署125个工业app其中生产类63个"},{"id":"B6428D7F-2D58-41A6-8A9D-F79380B8E955","source":"复习题2","type":"判断题","stem":"SupOS提供基于BPMN模型的工作流设计器，并以Restful API形式开放给开发者。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"工作流支持活动流转、网关判断、提交审批、流程会签等功能，支持启用、停用、删除、复制、升级、复原。","stemKey":"supos提供基于bpmn模型的工作流设计器并以restfulapi形式开放给开发者"},{"id":"D7E75D7A-A3BC-4CE8-8877-C7F6B3C0C15C","source":"复习题2","type":"判断题","stem":"SupOS支持多个工厂模型的定义，每个工厂模型支持分级和多节点关联。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"因此SupOS可支持不同业务模型的特定工厂模型组建，满足不同业务场景需要。","stemKey":"supos支持多个工厂模型的定义每个工厂模型支持分级和多节点关联"},{"id":"BE31C4D5-3023-43BD-A896-67FDACB447CA","source":"复习题2","type":"判断题","stem":"智能锅炉云平台主要运用平台的IaaS层和SaaS层。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"智能锅炉云平台建立在平台的IaaS、PaaS和SaaS三层资源和工具上。","stemKey":"智能锅炉云平台主要运用平台的iaas层和saas层"},{"id":"B39DBE16-3A2B-4517-A82D-81AA5FC9D688","source":"复习题2","type":"判断题","stem":"华为云深度学习与数据分析的上层应用包括人脸识别、行为品控分析、分拣流水线监控和数据可视化。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这些应用帮助物流企业实现仓库现场智能监控。","stemKey":"华为云深度学习与数据分析的上层应用包括人脸识别行为品控分析分拣流水线监控和数据可视化"},{"id":"9B03F75E-1BB8-4427-A9CC-47B6CE4813CF","source":"复习题2","type":"判断题","stem":"SupOS不支持集团型企业的组织架构。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SupOS支持集团型企业组织架构，可建立多级公司，每级公司可独立维护组织架构、用户、角色和功能权限。","stemKey":"supos不支持集团型企业的组织架构"},{"id":"420DEC40-759D-4062-A6FD-7996EA4645D8","source":"复习题2","type":"判断题","stem":"SupOS基于工业5T技术融合，将工业技术原理、行业知识等构建为可重复使用的平台内置微服务组件。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"5T即PT、ET、OT、AT、IT。","stemKey":"supos基于工业5t技术融合将工业技术原理行业知识等构建为可重复使用的平台内置微服务组件"},{"id":"16ABB725-F2BE-4211-A0C4-80BA39B49E71","source":"复习题2","type":"判断题","stem":"SupOS的对象模板可以同时继承多个其他模板。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"对象模板只能继承一个其他模板，对象实例只能继承一个对象模板。","stemKey":"supos的对象模板可以同时继承多个其他模板"},{"id":"0CE9C3F2-60DD-4004-90AF-CC3EE88A0A52","source":"复习题2","type":"判断题","stem":"基于华为云工业互联网服务，物流运输、仓储、配送等各环节数据可实时汇聚到云端。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"该方案实现物流运输、仓储、配送环节数据的实时汇聚，缩短供应商交货时间3%。","stemKey":"基于华为云工业互联网服务物流运输仓储配送等各环节数据可实时汇聚到云端"},{"id":"C0A67D5F-43BB-423B-BFB6-F23FD1F3F456","source":"复习题2","type":"判断题","stem":"SupOS只能本地化部署，不能云化部署。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"SupOS支持本地化部署和云化部署两种方式。","stemKey":"supos只能本地化部署不能云化部署"},{"id":"BED5F5B5-2836-477A-AB11-53392BE623D6","source":"复习题2","type":"判断题","stem":"SupOS的物联套件主要负责边缘端数据采集和控制。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"物联套件包括智能物联网关、IIoT边缘智能服务器和人工智能控制器等。","stemKey":"supos的物联套件主要负责边缘端数据采集和控制"},{"id":"5CD8F601-0B40-4489-99F3-94702DB2CAB5","source":"复习题2","type":"判断题","stem":"SupOS的国际化管理内置中文（简体）、中文（香港）和英文（美国）语言包，并支持用户自定义翻译。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"SupOS通过国际化管理系统配置适应多种语言环境，内置上述三种语言包，用户可添加自定义内容及对应翻译。","stemKey":"supos的国际化管理内置中文简体中文香港和英文美国语言包并支持用户自定义翻译"},{"id":"7BD0FC08-251F-4354-8A0F-5385DCE82454","source":"复习题2","type":"判断题","stem":"SupOS中功能集合具有继承功能。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"功能集合具有新增、删除、参照复制等功能，不具备继承功能。","stemKey":"supos中功能集合具有继承功能"},{"id":"976F0B66-56E8-45E3-A9A2-2EE88081ECD7","source":"复习题2","type":"判断题","stem":"智慧农业解决方案只监控作物种植环节，不涉及流通和食用环节。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"智慧农业解决方案对食物从“种下去”到“吃下去”的全过程进行监控。","stemKey":"智慧农业解决方案只监控作物种植环节不涉及流通和食用环节"},{"id":"633657FA-519B-4F64-9496-9D86FA2CD7D1","source":"复习题2","type":"判断题","stem":"MindSphere向上采集现场数据，向下提供大数据分析和工业App开发服务。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"MindSphere向下通过传感器、控制器及信息系统采集现场数据，向上提供大数据分析挖掘、工业App开发等服务。","stemKey":"mindsphere向上采集现场数据向下提供大数据分析和工业app开发服务"},{"id":"051AB794-7924-4A56-8CEA-E7DFBAD2CC9D","source":"复习题2","type":"判断题","stem":"东方国信是一家集大数据、云计算和移动互联网三大技术体系为一体的科技公司。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"东方国信以自主研发的大数据产品和解决方案服务于10多个行业和商业领域。","stemKey":"东方国信是一家集大数据云计算和移动互联网三大技术体系为一体的科技公司"},{"id":"3DA04947-451D-4563-9FD2-7CFE78D84DF1","source":"复习题2","type":"判断题","stem":"树根互联的根云平台已接入约690万台类型各异的工业设备。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"根云平台已接入约69万台工业设备，覆盖工程机械、纺织设备、农机、港航设备、注塑设备等。","stemKey":"树根互联的根云平台已接入约690万台类型各异的工业设备"},{"id":"40590042-6C0D-4969-9790-44751AE526A3","source":"复习题2","type":"判断题","stem":"SupOS多租户设计的关键是同一套程序下多个租户数据的隔离。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"多租户技术可降低环境建置成本，并通过数据隔离保障租户数据安全。","stemKey":"supos多租户设计的关键是同一套程序下多个租户数据的隔离"},{"id":"5E10A0DC-C37F-448D-A4D0-D6F704423886","source":"复习题2","type":"判断题","stem":"智慧水务平台的智能分析与故障预警功能是通过主流工业控制器实现的。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"智能分析与故障预警通过人工智能和大数据对采集数据进行分析评估，工业控制器是统一上云环节的接入对象。","stemKey":"智慧水务平台的智能分析与故障预警功能是通过主流工业控制器实现的"},{"id":"6DEC4EF5-B048-480D-BB2A-340EC5D527EE","source":"复习题2","type":"判断题","stem":"无人码头是未来港口发展的趋势。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"为适应未来无人码头趋势，洋山港三期对现有RTG装置进行远程改造。","stemKey":"无人码头是未来港口发展的趋势"},{"id":"76C713C1-FEB6-4147-AEB4-07DABD45EF7C","source":"复习题2","type":"判断题","stem":"智能锅炉云平台已连接420台工业锅炉。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"智能锅炉云平台已连接42台工业锅炉、9000多台运行数据。","stemKey":"智能锅炉云平台已连接420台工业锅炉"},{"id":"73D615C9-E441-4B93-B892-0C57B19B1C46","source":"复习题2","type":"判断题","stem":"镇海炼化仪控管理平台只能通过邮件通知报警信息，不支持短信推送。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"B","answerTexts":["错误"],"explanation":"平台对报警信息分级管理，并通过短信、邮件等方式推送至相关人员，实现24小时全天候监控。","stemKey":"镇海炼化仪控管理平台只能通过邮件通知报警信息不支持短信推送"},{"id":"14F4DC62-793B-4C37-BFE1-7ED8E99359E8","source":"复习题2","type":"判断题","stem":"港口整体安全系统能保障业务正常高效运转、感知潜在风险并定位网络设备故障。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"这是5G智慧港口安全方案的系统意义之一。","stemKey":"港口整体安全系统能保障业务正常高效运转感知潜在风险并定位网络设备故障"},{"id":"F82EB518-4C54-4107-AF26-F152172EF6A1","source":"复习题2","type":"判断题","stem":"5G智慧港口方案预计150台RTG设备远控改造全部完成后，可将生产率提高50%、运营成本降低50%以上。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"初步估计三年期节约经济效益将超千万元。","stemKey":"5g智慧港口方案预计150台rtg设备远控改造全部完成后可将生产率提高50%运营成本降低50%以上"},{"id":"8D1EADA0-74F4-4EBF-A2A4-A96D3F82CFF2","source":"复习题2","type":"判断题","stem":"洋山港RTG远程改造要求港口作业数据不离开港口的MEC网络。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"方案通过在本地部署MEC并将UPF下沉到MEC中，满足港口业务的数据不出港要求。","stemKey":"洋山港rtg远程改造要求港口作业数据不离开港口的mec网络"},{"id":"27608927-D3AA-4AFA-A682-74990CC89F56","source":"复习题2","type":"判断题","stem":"智慧水务运营云平台使设备运行效率提高了约40%。","options":[{"key":"A","text":"正确"},{"key":"B","text":"错误"}],"answer":"A","answerTexts":["正确"],"explanation":"平台使设备运行效率提高40%，停机时间减少，运营效率提高50%。","stemKey":"智慧水务运营云平台使设备运行效率提高了约40%"}];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const cleanText = (s) => String(s == null ? '' : s)
    .replace(/\u00a0/g, ' ')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();

  function normStem(s) {
    return String(s == null ? '' : s)
      .replace(/\u00a0/g, ' ')
      .replace(/[\u200b-\u200f\u2028\u2029\ufeff]/g, '')
      .replace(/\s+/g, '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[，。、；：？！,.;:?!'"“”‘’（）()【】\[\]《》<>—\-_\/\\]/g, '');
  }

  function judgePolarity(text) {
    const n = cleanText(text).toLowerCase().replace(/[\s.。．]/g, '');
    if (['正确', '对', '是', '√', 'true', 't', 'yes', 'y'].includes(n)) return 'pos';
    if (['错误', '错', '否', '×', 'x', 'false', 'f', 'no', 'n'].includes(n)) return 'neg';
    return '';
  }

  function letterAt(i) {
    return i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + (i % 26));
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    try {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.05;
    } catch (e) {
      return false;
    }
  }

  let panel = null;

  function inPanel(el) {
    try {
      return !!(el && el.closest && el.closest('#' + PANEL_ID));
    } catch (e) {
      return false;
    }
  }

  /* ================================================================== */
  /* 题库                                                               */
  /* ================================================================== */

  function normalizeBankItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const stem = cleanText(raw.stem || raw.q || raw.title || '');
    if (!stem) return null;

    let opts = raw.options || raw.o || [];
    if (!Array.isArray(opts)) opts = [];
    opts = opts.map((o, i) => {
      if (typeof o === 'string') return { key: letterAt(i), text: cleanText(o) };
      return {
        key: String(o.key != null ? o.key : (o.letter != null ? o.letter : (o.k != null ? o.k : letterAt(i)))).toUpperCase(),
        text: cleanText(o.text != null ? o.text : (o.t != null ? o.t : ''))
      };
    }).filter((o) => o.text);

    let texts = raw.answerTexts || raw.correctTexts || raw.correctText || raw.a || [];
    if (!Array.isArray(texts)) texts = [String(texts)];
    texts = texts.map((t) => cleanText(t)).filter(Boolean);

    let answer = String(
      raw.answer != null ? raw.answer :
      (raw.correctRaw != null ? raw.correctRaw : (raw.l != null ? raw.l : ''))
    ).replace(/[^A-Za-z]/g, '').toUpperCase();

    if (!texts.length && answer && opts.length) {
      texts = answer.split('').map((ch) => {
        const hit = opts.find((o) => o.key === ch);
        return hit ? hit.text : '';
      }).filter(Boolean);
    }
    if (!answer && texts.length) {
      answer = opts.filter((o) => texts.some((t) => normStem(o.text) === normStem(t))).map((o) => o.key).join('');
    }

    return {
      id: String(raw.id || raw.i || ''),
      source: raw.source || raw.s || '',
      examId: raw.examId || '',
      taskId: raw.taskId || '',
      no: Number(raw.no) || 0,
      type: raw.type || raw.t || '',
      stem,
      options: opts,
      answer,
      answerTexts: texts,
      explanation: cleanText(raw.explanation || raw.e || ''),
      stemKey: normStem(stem)
    };
  }

  function loadUserItems() {
    try {
      const raw = window.localStorage.getItem(USER_BANK_KEY);
      if (!raw) return [];
      const j = JSON.parse(raw);
      if (Array.isArray(j)) return j;
      if (j && Array.isArray(j.questions)) return j.questions;
    } catch (e) { /* ignore */ }
    return [];
  }

  function saveUserItems(items) {
    try {
      window.localStorage.setItem(USER_BANK_KEY, JSON.stringify(items));
      return true;
    } catch (e) {
      return false;
    }
  }

  const builtinItems = BUILTIN_BANK.map(normalizeBankItem).filter(Boolean);
  let userItems = loadUserItems().map(normalizeBankItem).filter(Boolean);
  let bank = buildBank();

  function buildBank() {
    const byId = new Map();
    const noIdItems = [];
    for (const q of builtinItems.concat(userItems)) {
      if (!q) continue;
      if (q.id) byId.set(q.id, q);
      else noIdItems.push(q);
    }
    const all = Array.from(byId.values());
    for (const q of noIdItems) {
      if (!all.some((x) => x.stemKey === q.stemKey)) all.push(q);
    }
    const byStem = new Map();
    for (const q of all) {
      if (q.stemKey && !byStem.has(q.stemKey)) byStem.set(q.stemKey, q);
    }
    return { all, byId, byStem };
  }

  function rebuildBank() {
    bank = buildBank();
  }

  function upsertUserItems(models) {
    let added = 0;
    let updated = 0;
    for (const q of models) {
      const idx = userItems.findIndex((x) => (q.id && x.id === q.id) || (!q.id && x.stemKey === q.stemKey));
      if (idx >= 0) {
        userItems[idx] = q;
        updated++;
      } else {
        userItems.push(q);
        added++;
      }
    }
    if (added || updated) saveUserItems(userItems);
    rebuildBank();
    return { added, updated };
  }

  function findBankEntry(q) {
    if (q.id && bank.byId.has(q.id)) return bank.byId.get(q.id);
    if (q.stemKey && bank.byStem.has(q.stemKey)) return bank.byStem.get(q.stemKey);
    return null;
  }

  function sameAnswerSet(a, b) {
    const one = (a.answerTexts || []).map(normStem).filter(Boolean).sort().join('|');
    const two = (b.answerTexts || []).map(normStem).filter(Boolean).sort().join('|');
    return !!one && one === two;
  }

  function findOptionIndices(options, bq) {
    if (!options || !options.length || !bq) return [];
    const out = [];
    for (const wanted of (bq.answerTexts || [])) {
      if (!wanted) continue;
      let idx = options.findIndex((o) => normStem(o.text) === normStem(wanted));
      if (idx < 0) {
        const pol = judgePolarity(wanted);
        if (pol) idx = options.findIndex((o) => judgePolarity(o.text) === pol);
      }
      if (idx < 0) {
        idx = options.findIndex((o) => {
          const a = normStem(o.text);
          const b = normStem(wanted);
          return !!(a && b && (a.includes(b) || b.includes(a)));
        });
      }
      if (idx >= 0 && !out.includes(idx)) out.push(idx);
    }
    if (!out.length && bq.answer && bq.options && bq.options.length === options.length) {
      const sameOrder = bq.options.every((bo, i) => options[i] && normStem(bo.text) === normStem(options[i].text));
      if (sameOrder) {
        for (const ch of bq.answer) {
          const idx = options.findIndex((o) => o.key === ch);
          if (idx >= 0 && !out.includes(idx)) out.push(idx);
        }
      }
    }
    return out.sort((a, b) => a - b);
  }

  /* ================================================================== */
  /* 页面解析                                                           */
  /* ================================================================== */

  function getQuestionRoots() {
    let roots = Array.from(document.querySelectorAll('.subjectList .subjectDet'));
    if (!roots.length) roots = Array.from(document.querySelectorAll('.subjectDet, .questionLi'));
    const seen = new Set();
    return roots.filter((r) => {
      if (seen.has(r)) return false;
      seen.add(r);
      return !!(r.innerText || '').trim();
    });
  }

  function parseHeader(text) {
    const head = cleanText(text);
    const hm = head.match(/^\s*(\d+)\s*[\.、．]?\s*【\s*([^】]+?)\s*】\s*(?:[（(]?\s*([\d.]+)\s*分?\s*[)）]?)?/);
    return {
      no: hm ? Number(hm[1]) : null,
      type: hm ? String(hm[2]).replace(/\s+/g, '') : '',
      score: hm && hm[3] ? Number(hm[3]) : null
    };
  }

  function getHeaderText(root) {
    const el = root.querySelector('.title, .seeTitle .xvhao, .xvhao, .question-title');
    return cleanText(el ? (el.innerText || el.textContent || '') : '');
  }

  function getStem(root) {
    const candidates = [
      root.querySelector('h5 .htmlP'),
      root.querySelector('h5'),
      root.querySelector('.titleBox .seeTitle .htmlP'),
      root.querySelector('.titleBox .seeTitle'),
      root.querySelector('.seeTitle .htmlP')
    ];
    for (const el of candidates) {
      if (!el) continue;
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.xvhao, .title, .el-tag').forEach((n) => n.remove());
      const t = cleanText(clone.innerText || clone.textContent || '');
      if (t) return t;
    }
    return '';
  }

  function isOptionSelectedEl(el) {
    if (!el) return false;
    try {
      if (el.classList && el.classList.contains('is-checked')) return true;
      if (el.getAttribute && el.getAttribute('aria-checked') === 'true') return true;
      const inp = el.querySelector && el.querySelector('input');
      if (inp && inp.checked) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function parseOptions(root) {
    let els = Array.from(root.querySelectorAll('.optionList label'));
    if (!els.length) els = Array.from(root.querySelectorAll('.optionList [role="radio"], .optionList [role="checkbox"], .optionList li'));
    if (!els.length) els = Array.from(root.querySelectorAll('.stem_answer .answerBg'));

    const out = [];
    els.forEach((el, i) => {
      let txt = cleanText(el.innerText || el.textContent || '');
      if (!txt) return;
      let key = '';
      const m = txt.match(/^\s*([A-Za-z])\s*[.、．:：)）]?\s*/);
      if (m) {
        key = m[1].toUpperCase();
        txt = txt.slice(m[0].length).trim();
      }
      if (!key) key = letterAt(i);
      const input = el.querySelector('input');
      out.push({
        el,
        key,
        text: txt,
        input,
        selected: isOptionSelectedEl(el)
      });
    });
    return out;
  }

  function parseDomQuestion(root, idx) {
    const header = parseHeader(getHeaderText(root));
    const stem = getStem(root);
    return {
      root,
      id: root.id || '',
      no: header.no || (idx + 1),
      type: header.type,
      score: header.score,
      stem,
      stemKey: normStem(stem),
      options: parseOptions(root)
    };
  }

  function parseAnswerInfo(root, options) {
    const ansEl = root.querySelector('.answerDet');
    if (!ansEl) return null;
    const ansText = String(ansEl.innerText || '').replace(/\u00a0/g, ' ').replace(/\r/g, '');
    const am = ansText.match(/正确答案\s*[:：]\s*([\s\S]*?)(?=\n?\s*解析\s*[:：]|$)/);
    const em = ansText.match(/解析\s*[:：]\s*([\s\S]*)$/);
    const rawAns = (am ? am[1] : '').replace(/\s+/g, '').trim();

    let letters = [];
    const rawLetters = (rawAns.match(/[A-Za-z]/g) || []).map((c) => c.toUpperCase());
    if (rawLetters.length && rawLetters.every((ch) => options.some((o) => o.key === ch))) {
      letters = Array.from(new Set(rawLetters));
    }
    let texts = letters.map((ch) => {
      const hit = options.find((o) => o.key === ch);
      return hit ? hit.text : '';
    }).filter(Boolean);

    if (!texts.length && rawAns) {
      const pol = judgePolarity(rawAns);
      if (pol) {
        const hit = options.find((o) => judgePolarity(o.text) === pol);
        if (hit) {
          texts = [hit.text];
          letters = [hit.key];
        }
      }
      if (!texts.length) {
        const hit = options.find((o) => normStem(o.text) === normStem(rawAns));
        if (hit) {
          texts = [hit.text];
          letters = [hit.key];
        }
      }
      if (!texts.length) texts = [rawAns];
    }

    if (!texts.length) return null;
    return {
      letters,
      texts,
      explanation: cleanText(em ? em[1] : '').replace(/\n+/g, ' ')
    };
  }

  function findExamName() {
    const lines = String(document.body.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    for (const line of lines.slice(0, 40)) {
      if (line.length > 40) continue;
      if (/得分|用时|次数|提交时间|批阅|要求|返回/.test(line)) continue;
      if (/^(复习题|模块|第.+章|.{0,14}(作业|测验|考试|练习))/.test(line)) return line;
    }
    return '';
  }

  function domToBank(root, idx, source) {
    const q = parseDomQuestion(root, idx);
    const info = parseAnswerInfo(root, q.options);
    if (!info) return null;
    const params = new URLSearchParams(location.search);
    return {
      id: q.id,
      source: source || '页面抓取',
      examId: params.get('id') || '',
      taskId: params.get('taskId') || '',
      no: q.no,
      type: q.type,
      score: q.score,
      stem: q.stem,
      options: q.options.map((o) => ({ key: o.key, text: o.text })),
      answer: info.letters.join(''),
      answerTexts: info.texts,
      explanation: info.explanation
    };
  }

  function detectKind() {
    const roots = getQuestionRoots();
    if (!roots.length) return 'other';
    if (document.querySelectorAll('.answerDet').length > 0) return 'view';
    for (const r of roots) {
      const inputs = r.querySelectorAll('input[type="radio"], input[type="checkbox"]');
      for (const inp of inputs) {
        if (!inp.disabled) return 'work';
      }
    }
    return 'view-locked';
  }

  /* ================================================================== */
  /* 日志与面板                                                         */
  /* ================================================================== */

  const logLines = [];
  let busy = false;

  function log(msg) {
    const line = new Date().toLocaleTimeString('zh-CN', { hour12: false }) + ' ' + msg;
    logLines.push(line);
    if (logLines.length > 80) logLines.shift();
    try { console.log('[ICVE-BANK]', msg); } catch (e) { /* ignore */ }
    const el = document.getElementById('ibh-log');
    if (el) {
      el.textContent = logLines.slice(-11).join('\n');
      el.scrollTop = el.scrollHeight;
    }
  }

  function copyText(text) {
    try {
      if (typeof GM_setClipboard === 'function') {
        GM_setClipboard(text, 'text');
        return true;
      }
    } catch (e) { /* ignore */ }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  const CSS = `
#ibh-panel{position:fixed;top:12px;right:12px;width:362px;z-index:2147483646;background:#fff;color:#1f2937;border:1px solid #d6e0ea;border-radius:10px;box-shadow:0 8px 24px rgba(15,23,42,.18);font:12px/1.5 -apple-system,"Microsoft YaHei",sans-serif;overflow:hidden}
#ibh-panel .ibh-hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:linear-gradient(90deg,#5b21b6,#2563eb);color:#fff;font-weight:700;font-size:13px;cursor:move;user-select:none}
#ibh-panel .ibh-hd .ibh-ver{font-weight:400;opacity:.75;font-size:11px}
#ibh-panel .ibh-hd button{margin-left:auto;background:rgba(255,255,255,.22);border:0;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;font:12px/1.4 inherit}
#ibh-panel .ibh-bd{padding:8px 10px}
#ibh-panel .ibh-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-size:12px}
#ibh-panel .ibh-badge{background:#eef4ff;color:#1d4ed8;border-radius:999px;padding:1px 8px;white-space:nowrap}
#ibh-panel .ibh-stat{color:#475569;text-align:right;font-size:11px}
#ibh-log{white-space:pre-wrap;word-break:break-all;background:#0f172a;color:#cbd5e1;border-radius:6px;padding:6px 8px;height:132px;overflow:auto;font-family:Consolas,Menlo,monospace;font-size:11px;line-height:1.45}
#ibh-panel .ibh-btns{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}
#ibh-panel button.ibh-act{flex:1;min-width:64px;padding:5px 4px;border:1px solid #cbd5e1;background:#f8fafc;color:#1f2937;border-radius:6px;cursor:pointer;font-size:12px;font-family:inherit}
#ibh-panel button.ibh-act:hover{background:#eff6ff;border-color:#93c5fd}
#ibh-panel button.ibh-act.primary{background:#2563eb;border-color:#2563eb;color:#fff}
#ibh-panel button.ibh-act.primary:hover{background:#1d4ed8}
#ibh-panel .ibh-tip{margin-top:6px;color:#64748b;font-size:11px;line-height:1.4}
#ibh-panel.ibh-min .ibh-bd{display:none}
`;

  function addStyle() {
    try {
      if (typeof GM_addStyle === 'function') {
        GM_addStyle(CSS);
        return;
      }
    } catch (e) { /* ignore */ }
    const st = document.createElement('style');
    st.id = 'ibh-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function makeDraggable(wrap) {
    const hd = wrap.querySelector('.ibh-hd');
    if (!hd) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(POS_KEY) || 'null');
      if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
        wrap.style.left = Math.max(0, Math.min(window.innerWidth - 80, saved.left)) + 'px';
        wrap.style.top = Math.max(0, Math.min(window.innerHeight - 40, saved.top)) + 'px';
        wrap.style.right = 'auto';
      }
    } catch (e) { /* ignore */ }

    let drag = null;
    hd.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      const r = wrap.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top };
      wrap.style.left = r.left + 'px';
      wrap.style.top = r.top + 'px';
      wrap.style.right = 'auto';
      try { hd.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    hd.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      const l = Math.max(0, Math.min(window.innerWidth - 80, drag.ox + dx));
      const t = Math.max(0, Math.min(window.innerHeight - 36, drag.oy + dy));
      wrap.style.left = l + 'px';
      wrap.style.top = t + 'px';
    });
    const endDrag = () => {
      if (!drag) return;
      drag = null;
      const r = wrap.getBoundingClientRect();
      try { window.localStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (e) { /* ignore */ }
    };
    hd.addEventListener('pointerup', endDrag);
    hd.addEventListener('pointercancel', endDrag);
  }

  function ensurePanel() {
    if (panel && document.getElementById(PANEL_ID)) return panel;
    if (document.getElementById(PANEL_ID)) {
      panel = document.getElementById(PANEL_ID);
      return panel;
    }
    addStyle();
    const wrap = document.createElement('div');
    wrap.id = PANEL_ID;
    wrap.innerHTML = `
      <div class="ibh-hd">智慧职教题库助手 <span class="ibh-ver">v${VERSION}</span><button type="button" id="ibh-min" title="最小化">—</button></div>
      <div class="ibh-bd">
        <div class="ibh-row"><span class="ibh-badge" id="ibh-kind">检测中…</span><span class="ibh-stat" id="ibh-stat"></span></div>
        <div id="ibh-log"></div>
        <div class="ibh-btns">
          <button type="button" class="ibh-act" data-act="diag">诊断</button>
          <button type="button" class="ibh-act primary" data-act="answer">一键作答</button>
          <button type="button" class="ibh-act" data-act="harvest">抓取答案</button>
          <button type="button" class="ibh-act" data-act="submit">提交</button>
          <button type="button" class="ibh-act" data-act="export">导出题库</button>
          <button type="button" class="ibh-act" data-act="import">导入题库</button>
        </div>
        <input type="file" id="ibh-file" accept=".json,application/json" style="display:none">
        <div class="ibh-tip">作者：@超级宅王小路 · 「一键作答」只填不交；「提交」会转点站内提交作业与确认框；「抓取答案」读取详情页官方答案并存入本地题库。</div>
      </div>`;
    (document.body || document.documentElement).appendChild(wrap);
    panel = wrap;

    const minBtn = wrap.querySelector('#ibh-min');
    minBtn.addEventListener('click', () => {
      wrap.classList.toggle('ibh-min');
      minBtn.textContent = wrap.classList.contains('ibh-min') ? '+' : '—';
    });

    wrap.querySelector('[data-act="diag"]').addEventListener('click', runDiag);
    wrap.querySelector('[data-act="answer"]').addEventListener('click', () => withBusy(autoAnswer));
    wrap.querySelector('[data-act="harvest"]').addEventListener('click', () => harvestCurrentView(false));
    wrap.querySelector('[data-act="submit"]').addEventListener('click', () => withBusy(doSubmit));
    wrap.querySelector('[data-act="export"]').addEventListener('click', exportBank);
    wrap.querySelector('[data-act="import"]').addEventListener('click', () => {
      const f = wrap.querySelector('#ibh-file');
      if (f) f.click();
    });

    const file = wrap.querySelector('#ibh-file');
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (f) importFile(f);
      file.value = '';
    });

    makeDraggable(wrap);
    return wrap;
  }

  function updateStatusUi(kind, statText) {
    const names = {
      work: '作答页',
      view: '详情页 · 有答案',
      'view-locked': '详情页 · 无答案',
      other: '未识别题目页'
    };
    const b = document.getElementById('ibh-kind');
    const s = document.getElementById('ibh-stat');
    if (b) b.textContent = names[kind] || kind;
    if (s) s.textContent = statText || '';
  }

  function refreshStatus() {
    const kind = detectKind();
    const roots = getQuestionRoots();
    const ansCount = document.querySelectorAll('.answerDet').length;

    if (kind === 'work') {
      let matched = 0;
      roots.forEach((r, i) => {
        const q = parseDomQuestion(r, i);
        const bq = findBankEntry(q);
        if (bq && findOptionIndices(q.options, bq).length) matched++;
      });
      updateStatusUi(kind, '题目 ' + roots.length + ' · 可作答 ' + matched + ' · 题库 ' + bank.all.length);
    } else if (kind === 'view') {
      updateStatusUi(kind, '题目 ' + roots.length + ' · 答案 ' + ansCount + ' · 题库 ' + bank.all.length);
    } else if (kind === 'view-locked') {
      updateStatusUi(kind, '题目 ' + roots.length + ' · 未发布答案');
    } else {
      updateStatusUi(kind, '题库 ' + bank.all.length + ' 题');
    }
  }

  /* ================================================================== */
  /* 操作                                                               */
  /* ================================================================== */

  function runDiag() {
    const kind = detectKind();
    const roots = getQuestionRoots();
    const qs = roots.map((r, i) => parseDomQuestion(r, i));
    const ansBlocks = document.querySelectorAll('.answerDet').length;
    let matched = 0;
    let fillable = 0;
    const unmatched = [];
    qs.forEach((q) => {
      const bq = findBankEntry(q);
      if (!bq) {
        unmatched.push((q.no || '?') + ' 未匹配: ' + q.stem.slice(0, 32));
        return;
      }
      matched++;
      if (findOptionIndices(q.options, bq).length) fillable++;
      else unmatched.push((q.no || '?') + ' 选项不匹配');
    });
    const diag = {
      url: location.href,
      kind,
      total: qs.length,
      answerBlocks: ansBlocks,
      matched,
      fillable,
      bankSize: bank.all.length,
      userBankSize: userItems.length,
      unmatched: unmatched.slice(0, 20)
    };
    log('诊断：' + kind + ' · 题目 ' + qs.length + ' · 题库命中 ' + matched + '/' + qs.length + ' · 可作答 ' + fillable);
    if (unmatched.length) log('未匹配样例：' + unmatched.slice(0, 3).join('；'));
    const ok = copyText(JSON.stringify(diag, null, 2));
    log(ok ? '诊断 JSON 已复制到剪贴板' : '诊断完成（剪贴板不可用，详情见控制台）');
  }

  function clickOptionEl(el) {
    if (!el || typeof el.click !== 'function') return false;
    try {
      el.click();
      return true;
    } catch (e) {
      return false;
    }
  }

  function clickNeeded(q, idxs) {
    const want = new Set(idxs);
    const isMulti = /多选|不定项/.test(q.type || '') || q.options.some((o) => o.input && o.input.type === 'checkbox');
    if (isMulti) {
      q.options.forEach((opt, i) => {
        if (!!opt.selected !== want.has(i)) clickOptionEl(opt.el);
      });
    } else {
      const cur = q.options.findIndex((o) => o.selected);
      if (cur !== idxs[0]) clickOptionEl(q.options[idxs[0]].el);
    }
  }

  function selectedIndices(root) {
    return parseOptions(root).map((o, i) => (o.selected ? i : -1)).filter((i) => i >= 0);
  }

  async function autoAnswer() {
    const kind = detectKind();
    if (kind !== 'work') {
      log(kind === 'view' ? '当前是详情页，不是作答页' : '当前页面未识别到作答题目');
      return;
    }
    const roots = getQuestionRoots();
    const qs = roots.map((r, i) => parseDomQuestion(r, i));
    const plans = [];
    const unmatched = [];
    const noOption = [];
    qs.forEach((q) => {
      const bq = findBankEntry(q);
      if (!bq) {
        unmatched.push(q.no);
        return;
      }
      const idxs = findOptionIndices(q.options, bq);
      if (!idxs.length) {
        noOption.push(q.no);
        return;
      }
      plans.push({ q, idxs });
    });

    log('匹配题库 ' + plans.length + '/' + qs.length + ' 题，开始填答…' +
      (unmatched.length ? ' 未匹配 ' + unmatched.length + ' 题' : ''));

    for (const p of plans) clickNeeded(p.q, p.idxs);
    await sleep(280);

    let ok = 0;
    let fails = [];
    for (const p of plans) {
      const sel = selectedIndices(p.q.root);
      if (sel.length === p.idxs.length && sel.every((v, i) => v === p.idxs[i])) ok++;
      else fails.push(p);
    }
    if (fails.length) {
      for (const p of fails) {
        p.q.options = parseOptions(p.q.root);
        clickNeeded(p.q, p.idxs);
      }
      await sleep(320);
      ok = 0;
      fails = [];
      for (const p of plans) {
        const sel = selectedIndices(p.q.root);
        if (sel.length === p.idxs.length && sel.every((v, i) => v === p.idxs[i])) ok++;
        else fails.push(p);
      }
    }

    log('已作答 ' + ok + '/' + qs.length + ' 题' +
      (fails.length ? '；失败 ' + fails.length + ' 题（第 ' + fails.slice(0, 5).map((p) => p.q.no).join('、') + ' 题）' : '') +
      (unmatched.length ? '；无题库 ' + unmatched.length + ' 题' : '') +
      (noOption.length ? '；选项对不上 ' + noOption.length + ' 题' : ''));
    if (fails.length || noOption.length) log('可点「诊断」把未匹配情况复制出来排查。');
    refreshStatus();
  }

  function findSubmitButton() {
    const exact = /^(提交作业|提交试卷|提交答卷|提交答案|交卷|提交)$/;
    const all = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
    for (const el of all) {
      if (inPanel(el) || !isVisible(el) || el.disabled) continue;
      const t = cleanText(el.innerText || el.value || '');
      if (exact.test(t)) return el;
    }
    return null;
  }

  function findConfirmButton() {
    const seen = new Set();
    const selectors = [
      '.el-message-box__btns button',
      '.el-message-box button',
      '.el-dialog__footer .el-button',
      '.el-dialog .el-button',
      '.el-dialog__wrapper .el-button',
      '[role="dialog"] button'
    ];
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (seen.has(el) || inPanel(el) || !isVisible(el) || el.disabled) continue;
        seen.add(el);
        const t = cleanText(el.innerText || el.textContent || '');
        if (/^(确定|确认|确认提交|确定提交|继续提交|是)$/.test(t)) return el;
      }
    }
    return null;
  }

  async function doSubmit() {
    const kind = detectKind();
    if (kind !== 'work') {
      log('当前不是作答页，不能提交');
      return;
    }
    let ok = false;
    try {
      ok = window.confirm('确认提交作业？这会消耗一次作答机会。');
    } catch (e) { ok = false; }
    if (!ok) return;

    const btn = findSubmitButton();
    if (!btn) {
      log('未找到“提交作业/交卷”按钮');
      return;
    }
    log('点击提交按钮：' + cleanText(btn.innerText || btn.value || ''));
    clickOptionEl(btn);
    await sleep(700);

    let confirms = 0;
    for (let i = 0; i < 4; i++) {
      const c = findConfirmButton();
      if (!c) break;
      log('点击确认按钮：' + cleanText(c.innerText || c.textContent || ''));
      clickOptionEl(c);
      confirms++;
      await sleep(900);
    }
    if (!confirms) log('没有发现确认弹窗，若站点已提交则忽略。');
    await sleep(800);
    log('提交流程已执行；若页面停在弹窗，刷新后到详情页点“查看”即可看到答案。');
  }

  function harvestCurrentView(silent) {
    const roots = getQuestionRoots();
    const withAns = roots.filter((r) => r.querySelector('.answerDet'));
    if (!roots.length || !withAns.length) {
      if (!silent) log('当前页面未发现官方答案（需要先提交并进入查看详情页）');
      return { count: 0, withAnswers: 0, added: 0 };
    }
    const source = findExamName() || '页面抓取';
    const items = [];
    withAns.forEach((r, i) => {
      const q = domToBank(r, i, source);
      if (q) items.push(q);
    });
    if (!items.length) {
      if (!silent) log('发现答案块但未能解析出正确答案');
      return { count: roots.length, withAnswers: 0, added: 0 };
    }

    const upserts = [];
    for (const q of items) {
      const ex = (q.id && bank.byId.get(q.id)) || bank.byStem.get(q.stemKey);
      if (!ex) {
        upserts.push(q);
        continue;
      }
      const sameAns = sameAnswerSet(ex, q);
      const sameExp = (ex.explanation || '') === (q.explanation || '');
      if (!sameAns || !sameExp) upserts.push(q);
    }

    const before = bank.all.length;
    if (upserts.length) upsertUserItems(upserts);
    refreshStatus();
    const added = bank.all.length - before;
    log('抓取完成：本页 ' + roots.length + ' 题，含答案 ' + items.length + ' 题；题库新增 ' + added + ' 题，现共 ' + bank.all.length + ' 题');
    return { count: roots.length, withAnswers: items.length, added };
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    (document.body || document.documentElement).appendChild(a);
    a.click();
    setTimeout(() => {
      try { a.remove(); } catch (e) { /* ignore */ }
      try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
    }, 1000);
  }

  function exportBank() {
    const questions = bank.all.map((q) => ({
      id: q.id,
      source: q.source,
      examId: q.examId || '',
      taskId: q.taskId || '',
      no: q.no || 0,
      type: q.type || '',
      stem: q.stem,
      options: q.options.map((o) => ({ key: o.key, text: o.text })),
      answer: q.answer || '',
      answerTexts: q.answerTexts || [],
      explanation: q.explanation || ''
    }));
    const payload = {
      meta: {
        name: '智慧职教 SPOC 题库',
        exportedAt: new Date().toISOString(),
        count: questions.length,
        builtinCount: builtinItems.length,
        userAddedCount: userItems.length
      },
      questions
    };
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    downloadText('icve_bank_export_' + stamp + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    log('已导出题库：' + questions.length + ' 题');
  }

  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ''));
        let items = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
        if (!items) throw new Error('不是有效的题库 JSON（需要 questions 数组）');
        const models = items.map(normalizeBankItem).filter(Boolean);
        if (!models.length) throw new Error('题库中没有可用题目');
        const res = upsertUserItems(models);
        log('导入 ' + models.length + ' 题：用户题库新增 ' + res.added + '、更新 ' + res.updated + '；当前题库共 ' + bank.all.length + ' 题');
        refreshStatus();
      } catch (e) {
        log('导入失败：' + (e && e.message ? e.message : e));
      }
    };
    reader.onerror = () => log('读取文件失败');
    reader.readAsText(file, 'utf-8');
  }

  async function withBusy(fn) {
    if (busy) {
      log('正在执行，请稍候…');
      return;
    }
    busy = true;
    try {
      await fn();
    } catch (e) {
      log('执行出错：' + (e && e.message ? e.message : e));
      try { console.error(e); } catch (x) { /* ignore */ }
    } finally {
      busy = false;
    }
  }

  /* ================================================================== */
  /* 页面轮询与初始化                                                   */
  /* ================================================================== */

  let lastStatusSig = '';
  let lastHarvestSig = '';

  function tick() {
    try {
      ensurePanel();
      const roots = getQuestionRoots();
      const ansCount = document.querySelectorAll('.answerDet').length;
      const kind = detectKind();
      const sig = location.href + '|' + roots.length + '|' + ansCount;
      if (sig !== lastStatusSig) {
        lastStatusSig = sig;
        refreshStatus();
      }

      if (kind === 'view' && !busy && ansCount > 0 && ansCount === roots.length) {
        const firstAns = String((document.querySelector('.answerDet') || {}).innerText || '').slice(0, 80);
        const hs = location.href.split('#')[0] + '|' + roots.length + '|' + ansCount + '|' + firstAns;
        if (hs !== lastHarvestSig) {
          lastHarvestSig = hs;
          harvestCurrentView(true);
        }
      }
    } catch (e) {
      try { console.error('[ICVE-BANK] tick error', e); } catch (x) { /* ignore */ }
    }
  }

  function init() {
    if (document.getElementById(PANEL_ID)) return;
    ensurePanel();
    log('题库助手 v' + VERSION + ' 已加载；内置 ' + builtinItems.length + ' 题，附加 ' + userItems.length + ' 题');
    refreshStatus();
    tick();
    setInterval(tick, 1500);
    window.addEventListener('popstate', () => { lastStatusSig = ''; setTimeout(tick, 300); });
    window.addEventListener('hashchange', () => { lastStatusSig = ''; setTimeout(tick, 300); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
